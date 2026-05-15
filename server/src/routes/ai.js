const express = require('express');
const router = express.Router();

router.post('/chat', async (req, res) => {
  const { message, context } = req.body;
  if (!message?.trim()) return res.status(400).json({ error: 'Message required' });

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.json({
      reply: "I'm PriceWise AI! To enable AI responses, add GROQ_API_KEY to your server config (free at console.groq.com). PriceWise helps you compare flights, trains, buses, and products!"
    });
  }

  try {
    let systemPrompt = `You are PriceWise AI, a friendly and knowledgeable travel & shopping assistant for an Indian price comparison app. Help users find the best deals and compare options. Be concise (2-4 sentences max), conversational, and always use ₹ for prices.`;

    if (context?.type && context?.results?.length) {
      const top5 = context.results.slice(0, 5);
      systemPrompt += `\n\nUser is viewing ${context.type} results. Current options:\n`;
      top5.forEach((r, i) => {
        if (context.type === 'flight')
          systemPrompt += `${i+1}. ${r.airline} ${r.from?.city}→${r.to?.city} ₹${r.price} (${r.duration}, ${r.stops===0?'Non-stop':`${r.stops} stop`})\n`;
        else if (context.type === 'bus')
          systemPrompt += `${i+1}. ${r.operator} (${r.busType}) ₹${r.price} ⭐${r.rating} ${r.seatsLeft} seats\n`;
        else if (context.type === 'train')
          systemPrompt += `${i+1}. ${r.trainName} #${r.trainNumber} (${r.trainType}) ₹${r.price} ${r.duration}\n`;
        else
          systemPrompt += `${i+1}. ${r.name} ₹${r.price||'N/A'} on ${r.store||'various'}\n`;
      });
    }

    const Groq = require('groq-sdk');
    const client = new Groq({ apiKey });
    const response = await client.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      max_tokens: 300,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user',   content: message },
      ],
    });
    res.json({ reply: response.choices[0].message.content });
  } catch (err) {
    console.error('AI chat error:', err.message);
    res.status(500).json({ error: 'AI service unavailable' });
  }
});

module.exports = router;
