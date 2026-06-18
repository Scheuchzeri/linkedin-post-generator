import express from 'express';
import { generatePost } from '../services/claudeService.js';

const router = express.Router();

router.post('/generate', async (req, res) => {
  const { topic, tone, hashtags, emojis, length, imageBase64 } = req.body;

  if (!topic || topic.trim() === '') {
    return res.status(400).json({ error: 'Topic is required.' });
  }

  for (const [name, val] of [['tone', tone], ['hashtags', hashtags], ['emojis', emojis], ['length', length]]) {
    if (!Number.isInteger(val) || val < 1 || val > 5) {
      return res.status(400).json({ error: `"${name}" must be a number between 1 and 5.` });
    }
  }

  try {
    const result = await generatePost({ topic, tone, hashtags, emojis, length, imageBase64 });
    res.json(result);
  } catch (err) {
    console.error('Error generating post:', err.message);
    res.status(500).json({ error: 'Failed to generate post. Please try again.' });
  }
});

export default router;
