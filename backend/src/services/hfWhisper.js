const OpenAI = require("openai");
const fs = require("fs");

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/**
 * Transcribe audio file using OpenAI Whisper.
 * @param {string} audioFilePath - absolute path to audio file
 * @returns {Promise<string>} transcribed text
 */
async function transcribeAudio(audioFilePath) {
  const fileStream = fs.createReadStream(audioFilePath);

  const transcription = await getClient().audio.transcriptions.create({
    file: fileStream,
    model: "whisper-1",
    response_format: "text",
  });

  return transcription;
}

module.exports = { transcribeAudio };
