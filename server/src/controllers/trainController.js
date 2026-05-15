const { searchTrains } = require('../services/trainSearch');

async function getTrains(req, res) {
  const { from, to, date, class: travelClass = 'SL' } = req.query;
  if (!from || !to || !date) {
    return res.status(400).json({ error: 'from, to, and date are required' });
  }
  try {
    const results = await searchTrains({ from, to, date, travelClass });
    res.json({ from, to, date, travelClass, count: results.length, results });
  } catch (err) {
    console.error('[TrainController]', err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getTrains };
