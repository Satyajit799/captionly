const express = require("express");
const {
    upload,
    validateCaptionRequest,
} = require("../middleware/caption.middleware");
const { generateCaption } = require("../controllers/captionGeneration.controller");

const router = express.Router();

// POST /api/caption   (form-data: image = file, mood = text)
router.post("/", upload.single("image"), validateCaptionRequest, generateCaption);

module.exports = router;