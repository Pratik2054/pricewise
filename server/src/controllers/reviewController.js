const { pool } = require('../db/connection');

function makeProductKey(name) {
  return (name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
}

async function getReviews(req, res) {
  const key = req.params.productKey;
  if (!key) return res.status(400).json({ error: 'productKey required' });

  try {
    const { rows } = await pool.query(
      `SELECT id, reviewer_name, rating, comment, created_at
       FROM reviews WHERE product_key = $1 ORDER BY created_at DESC LIMIT 50`,
      [key]
    );
    const aggResult = await pool.query(
      `SELECT COUNT(*) AS total, AVG(rating) AS avg_rating FROM reviews WHERE product_key = $1`,
      [key]
    );
    const agg = aggResult.rows[0];
    return res.json({
      reviews: rows,
      total: Number(agg.total),
      avg_rating: parseFloat(agg.avg_rating || 0).toFixed(1),
    });
  } catch (err) {
    console.error('[Reviews] getReviews error:', err.message);
    return res.status(500).json({ error: 'Failed to fetch reviews' });
  }
}

async function addReview(req, res) {
  const { product_name, reviewer_name, rating, comment } = req.body;

  if (!product_name || !rating || !comment?.trim()) {
    return res.status(400).json({ error: 'product_name, rating, and comment are required' });
  }
  const r = parseInt(rating, 10);
  if (r < 1 || r > 5) return res.status(400).json({ error: 'Rating must be 1–5' });

  const key = makeProductKey(product_name);
  const name = (reviewer_name || 'Anonymous').trim().slice(0, 100) || 'Anonymous';

  try {
    const result = await pool.query(
      `INSERT INTO reviews (product_key, product_name, reviewer_name, rating, comment) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [key, product_name.slice(0, 500), name, r, comment.trim().slice(0, 2000)]
    );
    return res.status(201).json({ id: result.rows[0].id, message: 'Review added' });
  } catch (err) {
    console.error('[Reviews] addReview error:', err.message);
    return res.status(500).json({ error: 'Failed to add review' });
  }
}

module.exports = { getReviews, addReview };
