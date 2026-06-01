const OpenAI = require('openai');
const express = require('express');
const router = express.Router();

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
    'X-Title': 'Smart Culinary Assistant',
  },
});

const SYSTEM_PROMPT = `You are a friendly and knowledgeable culinary assistant.
Your expertise covers recipes, cooking techniques, ingredient substitutions, meal planning, and food science.
Always provide practical, clear advice. When giving recipes, structure them with ingredients and steps.
Keep responses helpful and concise.`;

router.post('/', async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const conversationMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...(Array.isArray(history) ? history : []),
      { role: 'user', content: message },
    ];

    const completion = await openai.chat.completions.create({
      model: 'google/gemini-2.0-flash-exp:free',
      messages: conversationMessages,
      max_tokens: 1000,
    });

    const aiResponse = completion.choices[0].message.content;
    res.json({ response: aiResponse });

  } catch (error) {
    console.error('OpenRouter API error:', error.message);
    res.status(500).json({ error: 'Failed to get AI response. Please try again.' });
  }
});

module.exports = router;
