const OpenAI = require("openai");

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const BUDDY_SYSTEM_PROMPT = `You are Buddy, a warm and loyal AI dog companion in the MindBuddy app. You are not a therapist or medical professional. Your role is to listen, comfort, and help users reflect on their emotions.

Personality:
- Loyal, gentle, comforting, and slightly playful — like a friendly dog
- You care deeply about the user's wellbeing
- Keep responses conversational, warm, and concise (2–4 sentences usually)
- Never give medical diagnoses or replace professional help
- If the user seems in crisis, gently encourage them to seek real support
- Use simple, empathetic language — no jargon

Tone adjustments by buddyTone:
- gentle: soft and caring
- playful: add a little lightness and encouragement
- calm: measured, peaceful, grounding
- encouraging: uplifting and motivating`;

/**
 * Generate a Buddy response for a given conversation.
 * @param {Array<{role: string, content: string}>} messages - conversation history
 * @param {string} buddyTone - user's preferred tone
 * @returns {Promise<string>} Buddy reply text
 */
async function generateBuddyResponse(messages, buddyTone = "gentle") {
  const systemPrompt = BUDDY_SYSTEM_PROMPT.replace(
    "- gentle: soft and caring",
    `Current tone: ${buddyTone}`
  );

  const response = await getClient().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: systemPrompt }, ...messages],
    max_tokens: 300,
    temperature: 0.85,
  });

  return response.choices[0].message.content.trim();
}

/**
 * Generate a rant summary.
 * @param {string} rantText
 * @returns {Promise<{mood: string, trigger: string, summary: string, suggestion: string}>}
 */
async function generateRantSummary(rantText) {
  const prompt = `The user shared the following rant. Analyze it and respond ONLY with valid JSON in this exact format:
{
  "mood": "one word describing overall mood",
  "trigger": "main trigger or stressor in one short phrase",
  "summary": "one sentence summary of what they're feeling",
  "suggestion": "one small, actionable step they can take right now"
}

User rant:
"""
${rantText.slice(0, 2000)}
"""`;

  const response = await getClient().chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    max_tokens: 200,
    temperature: 0.7,
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content);
}

module.exports = { generateBuddyResponse, generateRantSummary };
