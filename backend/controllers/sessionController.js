const { dbRun, dbGet, dbAll, dbInsert } = require('../models/database');

const getSessions = (req, res) => {
  try {
    const sessions = dbAll(
      'SELECT * FROM sessions WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(sessions);
  } catch (err) {
    console.error('Get sessions error:', err);
    res.status(500).json({ error: 'Failed to fetch sessions' });
  }
};

const createSession = (req, res) => {
  const { title = 'New Chat' } = req.body;
  try {
    const id = dbInsert(
      'INSERT INTO sessions (user_id, title) VALUES (?, ?)',
      [req.user.id, title]
    );
    const session = dbGet('SELECT * FROM sessions WHERE id = ?', [id]);
    res.status(201).json(session);
  } catch (err) {
    console.error('Create session error:', err);
    res.status(500).json({ error: 'Failed to create session' });
  }
};

const deleteSession = (req, res) => {
  const { id } = req.params;
  try {
    const session = dbGet(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });
    dbRun('DELETE FROM messages WHERE session_id = ?', [id]);
    dbRun('DELETE FROM sessions WHERE id = ?', [id]);
    res.json({ message: 'Session deleted' });
  } catch (err) {
    console.error('Delete session error:', err);
    res.status(500).json({ error: 'Failed to delete session' });
  }
};

const renameSession = (req, res) => {
  const { id } = req.params;
  const { title } = req.body;
  if (!title?.trim()) return res.status(400).json({ error: 'Title required' });
  try {
    const session = dbGet(
      'SELECT * FROM sessions WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    if (!session) return res.status(404).json({ error: 'Session not found' });
    dbRun('UPDATE sessions SET title = ? WHERE id = ?', [title.trim(), id]);
    res.json({ message: 'Session renamed' });
  } catch (err) {
    console.error('Rename session error:', err);
    res.status(500).json({ error: 'Failed to rename session' });
  }
};

module.exports = { getSessions, createSession, deleteSession, renameSession };
