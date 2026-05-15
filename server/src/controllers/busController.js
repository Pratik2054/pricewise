const { searchBuses } = require('../services/busSearch');

async function getBuses(req, res) {
  const { from, to, date } = req.query;
  if (!from || !to || !date) {
    return res.status(400).json({ error: 'from, to, and date are required' });
  }
  try {
    const results = await searchBuses({ from, to, date });
    res.json({ from, to, date, count: results.length, results });
  } catch (err) {
    console.error('[BusController]', err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getBuses };
