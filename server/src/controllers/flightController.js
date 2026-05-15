const { searchFlights } = require('../services/flightSearch');

async function getFlights(req, res) {
  const { from, to, date, adults = 1, class: cabinClass = 'economy' } = req.query;
  if (!from || !to || !date) {
    return res.status(400).json({ error: 'from, to, and date are required' });
  }
  try {
    const results = await searchFlights({ from, to, date, adults: parseInt(adults), cabinClass });
    res.json({ from, to, date, adults, cabinClass, count: results.length, results });
  } catch (err) {
    console.error('[FlightController]', err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getFlights };
