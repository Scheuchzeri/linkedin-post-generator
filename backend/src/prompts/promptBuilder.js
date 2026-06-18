export const TONE_DESCRIPTORS = [
  'Write in a very understated, low-key, almost reluctant tone — like you are sharing something only because someone asked.',
  'Write in a conversational, modest, slightly informal tone — friendly but not pushy.',
  'Write in a clear, confident, professional LinkedIn tone — authoritative without being stiff.',
  'Write with urgency and high stakes — the reader must feel this topic is critically important.',
  'Write with maximum passion and evangelical conviction — this topic has changed your life and you need the world to know.',
];

export const HASHTAG_DESCRIPTORS = [
  'Use no hashtags at all.',
  'Use 2–3 highly selective, niche hashtags only.',
  'Use 4–6 popular, relevant hashtags.',
  'Use 7–10 hashtags.',
  'Use 12 or more hashtags — go completely all out.',
];

export const EMOJI_DESCRIPTORS = [
  'Use no emojis at all.',
  'Use one emoji at most, placed sparingly.',
  'Use a few emojis to add emphasis at key moments.',
  'Use emojis throughout the post to make it visually expressive.',
  'Use emojis in virtually every sentence — maximum visual energy.',
];

export const LENGTH_DESCRIPTORS = [
  'The post must be approximately 25 words long.',
  'The post must be approximately 50 words long.',
  'The post must be approximately 100 words long.',
  'The post must be approximately 200 words long.',
  'The post must be approximately 250 words long.',
];

export function buildPrompt({ topic, tone, hashtags, emojis, length, imageBase64 }) {
  const system =
    `You are an expert LinkedIn ghostwriter.
Return ONLY a JSON object with exactly these three keys:
- "post": the full LinkedIn post body
- "hook": the opening sentence of the post (repeated from the post, used as a preview)
- "hashtags": an array of relevant hashtag strings, without the # symbol

Do not include any text, explanation, or markdown outside the JSON object.`;

  const imageInstruction = imageBase64
    ? '\nAn image has been provided. Reference the visual content naturally in the post copy.\n'
    : '';

  const userMessage =
    `Write a LinkedIn post about the following topic:\n\n${topic}\n${imageInstruction}\n` +
    `Tone: ${TONE_DESCRIPTORS[tone - 1]}\n` +
    `Hashtags: ${HASHTAG_DESCRIPTORS[hashtags - 1]}\n` +
    `Emojis: ${EMOJI_DESCRIPTORS[emojis - 1]}\n` +
    `Length: ${LENGTH_DESCRIPTORS[length - 1]}`;

  return { system, userMessage };
}
