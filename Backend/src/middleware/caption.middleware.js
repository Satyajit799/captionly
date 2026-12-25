const multer = require("multer");
const { MOODS } = require("../services/ai.service");

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB, same as the frontend
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image.heif"];

// Keeps the image in memory, nothing is saved to disk
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
});

// Checks the image and the mood before the controller runs
function validateCaptionRequest(req, res, next) {
    const { mood } = req.body;

    if (!req.file) {
        return res.status(400).json({ error: "Please upload an image." });
    }
    if (!ALLOWED_TYPES.includes(req.file.mimetype)) {
        return res.status(400).json({ error: "Use a JPG, PNG or WebP image." });
    }
    if (!mood || !Object.hasOwn(MOODS, mood)) {
        return res.status(400).json({
            error: `Mood must be one of: ${Object.keys(MOODS).join(", ")}.`,
        });
    }
    next();
}

// Central error handler (must have 4 arguments)
function handleErrors(err, req, res, next) {
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "Image is over 10 MB." });
    }
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Try again." });
}

module.exports = { upload, validateCaptionRequest, handleErrors };