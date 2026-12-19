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

test('retries a retired model with a second structured-output model', async t => {
    const models = [];
    t.mock.method(global, 'fetch', async (_, options) => {
        const body = JSON.parse(options.body);
        models.push(body.model);
        assert.equal(body.response_format.json_schema.strict, true);
        if (models.length === 1) return { ok: false, status: 400 };
        const content = JSON.stringify({ skills: ['Python'], preferred: ['Redis'] });
        return { ok: true, json: async () => ({ choices: [{ message: { content } }] }) };
    });
    const result = await post('Python required. Redis preferred.');
    assert.deepEqual(models, ['openai/gpt-oss-120b', 'openai/gpt-oss-20b']);
    assert.equal(result.statusCode, 200);
    assert.deepEqual(JSON.parse(result.body).terms[1], { name: 'Redis', preferred: true });
});

test('does not retry invalid credentials or leak provider details', async t => {
    const fetch = t.mock.method(global, 'fetch', async () => ({ ok: false, status: 401 }));
    const result = await post('Python');
    assert.equal(fetch.mock.callCount(), 1);
    assert.equal(result.statusCode, 503);
    assert.deepEqual(JSON.parse(result.body), { error: 'authorization' });
});

test('signals fallback without exposing upstream errors or credentials', async t => {
    t.mock.method(global, 'fetch', async () => ({ ok: true, json: async () => ({ choices: [] }) }));
    const result = await post('Django');
    assert.equal(result.statusCode, 502);
    assert.deepEqual(JSON.parse(result.body), { error: 'response' });
    delete process.env.GROQ_API_KEY;
    assert.equal((await post('Python')).statusCode, 503);
});

// This test file runs in an isolated Node test process with mocked fetch.
process.env.GROQ_API_KEY = 'test-only';

test('Vercel route forwards the parsed body and matcher response', async t => {
    const route = require('../api/match');
    const content = JSON.stringify({ skills: ['Python'], preferred: [] });
    t.mock.method(global, 'fetch', async () => ({
        ok: true, json: async () => ({ choices: [{ message: { content } }] })
    }));
    process.env.GROQ_API_KEY = 'test-only';
    const headers = {};
    const res = {
        setHeader(name, value) { headers[name] = value; },
        status(code) { this.code = code; return this; },
        send(body) { this.body = JSON.parse(body); }
    };
    await route({ method: 'POST', body: { description: 'Python developer' } }, res);
    assert.equal(res.code, 200);
    assert.equal(headers['Cache-Control'], 'no-store');
    assert.deepEqual(res.body.terms, [{ name: 'Python', preferred: false }]);
});
