import type { VercelRequest, VercelResponse } from '@vercel/node';
import OpenAI from 'openai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-api-key');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader('Access-Control-Allow-Origin', '*');

  const apiKey = (req.headers['x-api-key'] as string) || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: 'No API key provided. Set OPENAI_API_KEY or pass x-api-key header.' });
  }

  const { system, messages, model } = req.body as {
    system?: string;
    messages?: Array<{ role: string; content: string }>;
    model?: string;
  };

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array is required' });
  }

  try {
    const openai = new OpenAI({ apiKey });

    const chatMessages: OpenAI.ChatCompletionMessageParam[] = [];
    if (system) {
      chatMessages.push({ role: 'system', content: system });
    }
    for (const m of messages) {
      chatMessages.push({ role: m.role as 'user' | 'assistant', content: m.content });
    }

    const completion = await openai.chat.completions.create({
      model: model || 'gpt-4o',
      messages: chatMessages,
      max_tokens: 2048,
      temperature: 0.3,
    });

    const content = completion.choices[0]?.message?.content || '';
    return res.status(200).json({
      content,
      usage: completion.usage,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('OpenAI API error:', message);
    return res.status(500).json({ error: message });
  }
}
