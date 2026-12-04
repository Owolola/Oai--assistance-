import { GoogleGenAI } from "@google/genai";

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Server missing GEMINI_API_KEY environment variable.' });
  }

  try {
    const { prompt, mode } = req.body || {};
    if (!prompt) {
      return res.status(400).json({ error: 'Missing prompt in request body.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    
    let systemInstruction = "You are OAI v3.0, a helpful assistant.";
    if (mode === 'command') {
      systemInstruction = "You are a concise command executor. Perform the requested action or confirm it.";
    } else if (mode === 'message') {
      systemInstruction = "Format the following input into a polite, clear message.";
    } else if (mode === 'translate') {
      systemInstruction = "You are a translator. Output only the translation.";
    } else if (mode === 'class') {
      systemInstruction = "Summarize the following into key takeaways and action items.";
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction
      }
    });

    return res.status(200).json({
      reply: response.text || "No response generated.",
      mode: mode
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
