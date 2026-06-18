import Anthropic from '@anthropic-ai/sdk';
import { buildPrompt } from '../prompts/promptBuilder.js';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: process.env.ANTHROPIC_BASE_URL,
});

export async function generatePost(data) {
  const { system, userMessage } = buildPrompt(data);

  let userContent;
  if (data.imageBase64) {
    const [header, base64Data] = data.imageBase64.split(',');
    const mediaType = header.match(/:(.*?);/)[1];
    userContent = [
      { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Data } },
      { type: 'text', text: userMessage },
    ];
  } else {
    userContent = userMessage;
  }

  let response;
  try {
    response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system,
      messages: [{ role: 'user', content: userContent }],
    });
  } catch (apiErr) {
    // Proxy or API rejected the image — retry without it so the user still gets a post
    if (data.imageBase64 && apiErr.status === 400) {
      console.warn('[image] Image was rejected by the API gateway — retrying without image.');
      response = await client.messages.create({
        model: 'claude-sonnet-4-6',
        max_tokens: 1024,
        system,
        messages: [{ role: 'user', content: userMessage }],
      });
      // Signal to the route handler that the image was dropped
      response._imageDropped = true;
    } else {
      throw apiErr;
    }
  }

  const rawText = response.content[0].text;

  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error('Could not parse JSON from Claude response');
  }

  const result = JSON.parse(match[0]);
  if (response._imageDropped) result.imageDropped = true;
  return result;
}
