const { GoogleGenAI } = require("@google/genai");

// Model names change often. Copy the current one from the Gemini docs into .env
const MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Allowed moods. The frontend sends the key, the prompt gets the description.
const MOODS = {
    Casual: "relaxed, friendly and conversational, like a post from a friend",
    Funny: "witty and playful, with light humour but no insults",
    Professional: "polished, confident and suitable for a brand or LinkedIn post",
    Poetic: "lyrical and gentle, with imagery and feeling",
    Short: "very short, 2 to 5 words each",
};

function buildPrompt(mood) {
    return [
        "Look at this image and write 4 different social media captions for it.",
        `Tone: ${MOODS[mood]}.`,
        "Describe what is actually visible. Do not invent names, places or events.",
        "Also give 5 relevant hashtags.",
        'Reply with JSON only, no markdown, in exactly this shape: {"captions":["...","...","...","..."],"hashtags":["#...","#..."]}',
    ].join("\n");
}

// The docs show both `output_text` and `steps[-1].content[0].text`
function getText(interaction) {
    return (
        interaction.output_text ??
        interaction.steps?.at(-1)?.content?.[0]?.text ??
        ""
    );
}

function parseResponse(text) {
    const clean = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(clean);
    if (!Array.isArray(data.captions) || data.captions.length === 0) {
        throw new Error("Model returned no captions");
    }
    return {
        captions: data.captions.slice(0, 4).map(String),
        hashtags: (data.hashtags || []).slice(0, 5).map(String),
    };
}

async function generateCaptions(imageBuffer, mimeType, mood) {
    const interaction = await client.interactions.create({
        model: MODEL,
        input: [
            { type: "text", text: buildPrompt(mood) },
            {
                type: "image",
                data: imageBuffer.toString("base64"),
                mime_type: mimeType,
            },
        ],
    });

    return parseResponse(getText(interaction));
}

module.exports = { generateCaptions, MOODS };
