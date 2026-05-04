const OpenAI = require("openai");

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

/**
 * Run text through OpenAI Moderation API.
 * @param {string} text
 * @returns {Promise<{flagged: boolean, categories: object, scores: object}>}
 */
async function moderateText(text) {
  const response = await getClient().moderations.create({ input: text });
  const result = response.results[0];
  return {
    flagged: result.flagged,
    categories: result.categories,
    scores: result.category_scores,
  };
}

module.exports = { moderateText };
