const test = require('node:test');
const assert = require('node:assert/strict');
const { handler } = require('../netlify/functions/match');

const post = description => handler({ httpMethod: 'POST', body: JSON.stringify({ description }) });

test('validates the request before calling Groq', async () => {
    assert.equal((await handler({ httpMethod: 'GET' })).statusCode, 405);
    assert.equal((await handler({ httpMethod: 'POST', body: '{' })).statusCode, 400);
    for (const input of [null, 42, '   ', 'x'.repeat(10001)]) {
        assert.equal((await post(input)).statusCode, 400);
    }
});

test('only returns unique complete terms found in the job text', async t => {
    t.mock.method(global, 'fetch', async () => ({
        ok: true,
        json: async () => ({
            choices: [{ message: { content: JSON.stringify({
                skills: ['Django', 'DJANGO', 'Java', 'SQL', 'Docker', 'C++', 'Node.js', null],
                preferred: ['Django', 'Redis']
            }) } }]
        })
    }));
    const result = await post('Django, JavaScript, MySQL, C++, Node.js. Redis preferred.');
    assert.equal(result.statusCode, 200);
    assert.deepEqual(JSON.parse(result.body).terms, [
        { name: 'Django', preferred: false },
        { name: 'C++', preferred: false },
        { name: 'Node.js', preferred: false },
        { name: 'Redis', preferred: true }
    ]);
});

test('signals fallback without exposing upstream errors or credentials', async t => {
    t.mock.method(global, 'fetch', async () => ({ ok: true, json: async () => ({ choices: [] }) }));
    const result = await post('Django');
    assert.equal(result.statusCode, 502);
    assert.equal(result.body, '{}');
    delete process.env.GROQ_API_KEY;
    assert.equal((await post('Python')).statusCode, 503);
});

// This test file runs in an isolated Node test process with mocked fetch.
process.env.GROQ_API_KEY = 'test-only';
