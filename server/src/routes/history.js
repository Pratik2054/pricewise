const express = require('express');
const { pool } = require('../db/connection');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, type, query, created_at FROM user_search_history WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json({ history: rows.map(r => ({ ...r, query: typeof r.query === 'string' ? JSON.parse(r.query) : r.query })) });
  } catch (err) {
    console.error('History fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

router.post('/', authRequired, async (req, res) => {
  const { type, query } = req.body;
  if (!type || !query) return res.status(400).json({ error: 'type and query are required' });
  try {
    const result = await pool.query(
      'INSERT INTO user_search_history (user_id, type, query) VALUES ($1, $2, $3) RETURNING id',
      [req.user.id, type, JSON.stringify(query)]
    );
    res.json({ id: result.rows[0].id });
  } catch (err) {
    console.error('History save error:', err);
    res.status(500).json({ error: 'Failed to save history' });
  }
});

router.delete('/:id', authRequired, async (req, res) => {
  try {
    await pool.query('DELETE FROM user_search_history WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete entry' });
  }
});

router.delete('/', authRequired, async (req, res) => {
  try {
    await pool.query('DELETE FROM user_search_history WHERE user_id = $1', [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

module.exports = router;
