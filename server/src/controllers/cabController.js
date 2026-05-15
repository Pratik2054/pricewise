const { searchCabs } = require('../services/cabSearch');

async function getCabs(req, res) {
  const { from, to } = req.query;
  if (!from || !to) {
    return res.status(400).json({ error: 'from and to are required' });
  }
  try {
    const results = await searchCabs({ from, to });
    res.json({ from, to, count: results.length, results });
  } catch (err) {
    console.error('[CabController]', err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getCabs };
