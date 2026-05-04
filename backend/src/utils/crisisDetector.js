// Crisis keyword list — extends OpenAI Moderation with domain-specific phrases
const CRISIS_KEYWORDS = [
  "kill myself",
  "end my life",
  "want to die",
  "suicide",
  "suicidal",
  "self harm",
  "self-harm",
  "hurt myself",
  "cut myself",
  "no reason to live",
  "better off dead",
  "can't go on",
  "can not go on",
  "overdose",
  "not worth living",
  "goodbye forever",
];

/**
 * Detect if text contains crisis signals.
 * Also uses OpenAI moderation flagging for self-harm categories.
 * @param {string} text
 * @param {object} moderationResult - result from openaiModeration.moderateText()
 * @returns {boolean}
 */
function detectCrisis(text, moderationResult) {
  const lower = text.toLowerCase();
  const keywordMatch = CRISIS_KEYWORDS.some((kw) => lower.includes(kw));

  const modCrisis =
    moderationResult?.categories?.["self-harm"] ||
    moderationResult?.categories?.["self-harm/intent"] ||
    moderationResult?.categories?.["self-harm/instructions"] ||
    (moderationResult?.scores?.["self-harm"] ?? 0) > 0.5;

  return keywordMatch || modCrisis;
}

module.exports = { detectCrisis };
