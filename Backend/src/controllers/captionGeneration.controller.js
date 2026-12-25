const { generateCaptions } = require("../services/ai.service");

async function generateCaption(req, res, next) {
    try {
        const { mood } = req.body;
        const { buffer, mimetype } = req.file;

        const result = await generateCaptions(buffer, mimetype, mood);
        res.json(result); // { captions: [...], hashtags: [...] }
    } catch (err) {
        next(err);
    }
}

module.exports = { generateCaption };