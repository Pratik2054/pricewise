const { pool } = require('../db/connection');

async function createAlert(req, res) {
  const { email, product_name, product_image, search_query, store_name, target_price, current_price, product_url } = req.body;

  if (!email || !product_name || !search_query || !target_price || !current_price) {
    return res.status(400).json({
      error: 'email, product_name, search_query, target_price and current_price are required',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  if (parseFloat(target_price) >= parseFloat(current_price)) {
    return res.status(400).json({ error: 'Target price must be lower than the current price' });
  }

  try {
    await pool.query(
      `INSERT INTO price_alerts
         (email, product_name, product_image, search_query, store_name, target_price, current_price, product_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        email,
        product_name,
        product_image || null,
        search_query,
        store_name || null,
        parseFloat(target_price),
        parseFloat(current_price),
        product_url || null,
      ]
    );

    return res.json({
      success: true,
      message: `We'll email ${email} when "${product_name}" drops to ₹${parseFloat(target_price).toLocaleString('en-IN')} or below.`,
    });
  } catch (err) {
    console.error('Create alert error:', err);
    return res.status(500).json({ error: 'Failed to save price alert' });
  }
}

async function getAlertsByEmail(req, res) {
  const { email } = req.params;
  if (!email) return res.status(400).json({ error: 'Email required' });

  try {
    const { rows: alerts } = await pool.query(
      `SELECT id, product_name, product_image, search_query, store_name,
              target_price, current_price, product_url, is_active, last_checked, created_at
       FROM price_alerts
       WHERE email = $1
       ORDER BY created_at DESC`,
      [email]
    );
    res.json(alerts);
  } catch (err) {
    console.error('Get alerts error:', err);
    res.status(500).json({ error: 'Failed to fetch alerts' });
  }
}

async function deleteAlert(req, res) {
  const { id } = req.params;
  const { email } = req.body;

  try {
    const result = await pool.query(
      'UPDATE price_alerts SET is_active = FALSE WHERE id = $1 AND email = $2',
      [id, email]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Alert not found' });
    res.json({ success: true });
  } catch (err) {
    console.error('Delete alert error:', err);
    res.status(500).json({ error: 'Failed to delete alert' });
  }
}

async function getPriceHistory(req, res) {
  const { product_name } = req.params;
  const { store } = req.query;

  try {
    const params = [decodeURIComponent(product_name)];
    let query = `SELECT price, store_name, recorded_at FROM price_history WHERE product_name = $1`;

    if (store) { params.push(store); query += ` AND store_name = $${params.length}`; }
    query += ' ORDER BY recorded_at DESC LIMIT 30';

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Price history error:', err);
    res.status(500).json({ error: 'Failed to fetch price history' });
  }
}

module.exports = { createAlert, getAlertsByEmail, deleteAlert, getPriceHistory };
