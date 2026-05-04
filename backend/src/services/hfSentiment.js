const axios = require("axios");

const HF_TOKEN = process.env.HF_API_TOKEN;
const SENTIMENT_MODEL = "distilbert-base-uncased-finetuned-sst-2-english";
const BASE_URL = "https://api-inference.huggingface.co/models";

/**
 * Classify sentiment of text.
 * @param {string} text
 * @returns {Promise<{sentiment: "positive"|"neutral"|"negative", score: number}>}
 */
async function classifySentiment(text) {
  try {
    const response = await axios.post(
      `${BASE_URL}/${SENTIMENT_MODEL}`,
      { inputs: text.slice(0, 512) },
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    const scores = Array.isArray(response.data[0]) ? response.data[0] : response.data;
    const sorted = scores.sort((a, b) => b.score - a.score);
    const top = sorted[0];
    const label = top.label.toUpperCase();

    let sentiment = "neutral";
    if (label === "POSITIVE") sentiment = "positive";
    else if (label === "NEGATIVE") sentiment = "negative";

    return { sentiment, score: top.score };
  } catch (error) {
    console.error("Sentiment classification error:", error.message);
    return { sentiment: "neutral", score: 1 };
  }
}

module.exports = { classifySentiment };
