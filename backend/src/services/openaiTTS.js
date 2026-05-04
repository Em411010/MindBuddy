const OpenAI = require("openai");
const path = require("path");
const fs = require("fs");

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const ttsDir = path.join(__dirname, "../../uploads/tts");
if (!fs.existsSync(ttsDir)) fs.mkdirSync(ttsDir, { recursive: true });

/**
 * Generate Buddy voice audio using OpenAI TTS.
 * @param {string} text - text to speak
 * @returns {Promise<string>} relative URL of the generated audio file
 */
async function generateTTS(text) {
  const filename = `tts-${Date.now()}.mp3`;
  const filePath = path.join(ttsDir, filename);

  const response = await getClient().audio.speech.create({
    model: "tts-1",
    voice: "nova", // warm, friendly voice
    input: text.slice(0, 4096),
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(filePath, buffer);

  return `/uploads/tts/${filename}`;
}

module.exports = { generateTTS };
