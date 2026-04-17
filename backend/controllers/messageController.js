const { dbRun, dbGet, dbAll, dbInsert } = require('../models/database');
const fetch = require('node-fetch');

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const AI_MODEL = 'mistralai/mistral-7b-instruct:free';

const callAI = async (history) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not configured. Please add it to your .env file.');

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:5173',
      'X-Title': 'NexusAI Chat App',
    },
    body: JSON.stringify({
      model: AI_MODEL,
      messages: history.map((m) => ({ role: m.role, content: m.content })),
      max_tokens: 1024,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    let msg = `AI API error (${response.status})`;
    try { msg = JSON.parse(text).error?.message || msg; } catch (_) {}
    throw new Error(msg);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error('No response from AI model');
  return content;
};

const getMessages = (req, res) => {
  const { sessionId } = req.params;
  try {
    const session = dbGet(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [sessionId, req.user.id]
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const messages = dbAll(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY timestamp ASC',
      [sessionId]
    );
    res.json(messages);
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
};

const sendMessage = async (req, res) => {
  const { sessionId, content } = req.body;
  if (!sessionId || !content?.trim())
    return res.status(400).json({ error: 'Session ID and content are required' });

  try {
    const session = dbGet(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [sessionId, req.user.id]
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });

    // Save user message
    dbInsert(
      'INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)',
      [sessionId, 'user', content.trim()]
    );

    // Get full history for context
    const history = dbAll(
      'SELECT role, content FROM messages WHERE session_id = ? ORDER BY timestamp ASC',
      [sessionId]
    );

    // Call AI
    const aiContent = await callAI(history);

    // Save AI response
    const aiId = dbInsert(
      'INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)',
      [sessionId, 'assistant', aiContent]
    );

    // Auto-rename session on first exchange
    if (session.title === 'New Chat') {
      const msgCount = dbAll(
        'SELECT id FROM messages WHERE session_id = ?',
        [sessionId]
      ).length;
      if (msgCount <= 2) {
        const autoTitle =
          content.trim().length > 45
            ? content.trim().substring(0, 45) + '…'
            : content.trim();
        dbRun('UPDATE sessions SET title = ? WHERE id = ?', [autoTitle, sessionId]);
      }
    }

    const aiMessage = dbGet('SELECT * FROM messages WHERE id = ?', [aiId]);
    const updatedSession = dbGet('SELECT * FROM sessions WHERE id = ?', [sessionId]);

    res.json({ message: aiMessage, session: updatedSession });
  } catch (err) {
    console.error('Send message error:', err.message);
    res.status(500).json({ error: err.message || 'Failed to process message' });
  }
};

module.exports = { getMessages, sendMessage };
