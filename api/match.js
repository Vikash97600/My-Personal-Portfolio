const { handler } = require('../netlify/functions/match');

// Keep the same-origin matcher endpoint available on the Vercel deployment.
module.exports = async (req, res) => {
    const result = await handler({
        httpMethod: req.method,
        body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
    });
    for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value);
    res.status(result.statusCode).send(result.body);
};
