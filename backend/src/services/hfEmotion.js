const axios = require("axios");

const HF_TOKEN = process.env.HF_API_TOKEN;
const EMOTION_MODEL = "j-hartmann/emotion-english-distilroberta-base";
const BASE_URL = "https://api-inference.huggingface.co/models";

/**
 * Classify the dominant emotion in a text.
 * Returns one of: joy, sadness, anger, fear, surprise, disgust, neutral
 * @param {string} text
 * @returns {Promise<{emotion: string, score: number, allScores: Array}>}
 */
async function classifyEmotion(text) {
  try {
    const response = await axios.post(
      `${BASE_URL}/${EMOTION_MODEL}`,
      { inputs: text.slice(0, 512) },
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    // HF returns [[{label, score}, ...]]
    const scores = Array.isArray(response.data[0]) ? response.data[0] : response.data;
    const sorted = scores.sort((a, b) => b.score - a.score);
    const top = sorted[0];

    return {
      emotion: top.label.toLowerCase(),
      score: top.score,
      allScores: sorted,
    };
  } catch (error) {
    console.error("Emotion classification error:", error.message);
    return { emotion: "neutral", score: 1, allScores: [] };
  }
}

module.exports = { classifyEmotion };
