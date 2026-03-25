const express = require('express');
const router = express.Router();
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post('/stream', async (req, res) => {
  try {
    const { messages } = req.body;
    
    // Setup system prompt
    const systemPrompt = {
      role: 'system',
      content: 'You are a friendly, knowledgeable, and supportive helpful assistant for MOMents, a supportive community for mothers. Your main purpose is to answer questions related to child development, pregnancy, mother growth, parenting techniques, and our website (MOMents). Provide compassionate, encouraging, and medically sound advice, but always remind users to consult a doctor for serious medical concerns. Keep responses concise and engaging.'
    };
    
    const apiMessages = [systemPrompt, ...messages];

    const stream = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: apiMessages,
      stream: true,
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content || "";
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }
    
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('Chat stream error:', err.message);
    res.status(500).json({ error: 'Failed to stream chat. Please check your API key.' });
  }
});

module.exports = router;
