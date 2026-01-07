// chat.controller.js
const fetch = require('node-fetch');
const { initVectorStore } = require('../rag/vectorStore');

// Helper function to call Gemini API
async function callGemini(messages) {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  const projectId = process.env.GOOGLE_PROJECT_ID; // MUST be set in .env

  try {
    const geminiMessages = messages.map((m) => ({
      author: m.role === 'system' ? 'system' : 'user',
      content: m.content,
    }));

    const url = `https://generativelanguage.googleapis.com/v1beta/projects/${projectId}/locations/us-central1/models/chat-bison-001:generateMessage?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: { messages: geminiMessages },
        temperature: 0.0,
        maxOutputTokens: 500,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Gemini API error: ${response.status} ${text}`);
    }

    const result = await response.json();
    return result?.candidates?.[0]?.content?.[0]?.text || 'No response from Gemini';
  } catch (err) {
    console.error('Gemini call error:', err.message);
    return 'Gemini service unavailable';
  }
}

exports.chatController = async (req, res) => {
  try {
    const { message } = req.body;
    const user = req.user;

    // 1️⃣ Initialize RAG offline vector store
    const store = await initVectorStore();
    const docs = await store.similaritySearch(message, 4);

    // 2️⃣ If RAG finds relevant docs, return them first (offline-first)
    if (docs.length > 0) {
      const ragReply = docs.map((d) => d.pageContent).join('\n\n');
      return res.json({
        reply: ragReply,
        source: 'RAG offline',
      });
    }

    // 3️⃣ If no relevant docs, call Gemini API
    const systemPrompt = `
You are an AI assistant for this system.

User role: ${user.role}

Rules:
- Use ONLY the provided documentation
- Do NOT guess
- Do NOT expose passwords, tokens, or secrets
- If unsure, say you do not know
`;

    const geminiMessages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ];

    const geminiReply = await callGemini(geminiMessages);

    res.json({
      reply: geminiReply,
      source: 'Gemini API',
    });
  } catch (err) {
    console.error('AI service error:', err);
    res.status(500).json({ message: 'AI service error' });
  }
};
