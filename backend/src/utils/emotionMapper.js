const emotionToDogState = {
  joy: "happy",
  sadness: "sad_comfort",
  fear: "stressed_calm",
  anger: "angry_calm",
  surprise: "thinking",
  disgust: "sad_comfort",
  neutral: "idle",
  stress: "stressed_calm",
  lonely: "sad_comfort",
  crisis: "crisis_alert",
};

/**
 * Map an emotion label to a Buddy dog animation state.
 * @param {string} emotion
 * @param {boolean} isCrisis
 * @returns {string} buddyState
 */
function mapEmotionToBuddyState(emotion, isCrisis = false) {
  if (isCrisis) return "crisis_alert";
  return emotionToDogState[emotion?.toLowerCase()] || "idle";
}

module.exports = { mapEmotionToBuddyState, emotionToDogState };
