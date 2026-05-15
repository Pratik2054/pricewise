const express = require('express');
const { pool } = require('../db/connection');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/', authRequired, async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, type, item_key, item_data, created_at FROM wishlists WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json({ items: rows.map(r => ({ ...r, item_data: typeof r.item_data === 'string' ? JSON.parse(r.item_data) : r.item_data })) });
  } catch (err) {
    console.error('Wishlist fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch wishlist' });
  }
});

router.post('/', authRequired, async (req, res) => {
  const { type, item_key, item_data } = req.body;
  if (!type || !item_key) return res.status(400).json({ error: 'type and item_key required' });
  try {
    const result = await pool.query(
      'INSERT INTO wishlists (user_id, type, item_key, item_data) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, item_key) DO UPDATE SET created_at = NOW() RETURNING id',
      [req.user.id, type, item_key, JSON.stringify(item_data || {})]
    );
    res.json({ id: result.rows[0]?.id || 0, item_key });
  } catch (err) {
    console.error('Wishlist save error:', err);
    res.status(500).json({ error: 'Failed to save item' });
  }
});

router.delete('/:key', authRequired, async (req, res) => {
  try {
    await pool.query('DELETE FROM wishlists WHERE user_id = $1 AND item_key = $2', [req.user.id, req.params.key]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove item' });
  }
});

module.exports = router;
