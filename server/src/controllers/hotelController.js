const { searchHotels } = require('../services/hotelSearch');

async function getHotels(req, res) {
  const { city, checkIn, checkOut, guests = 1, rooms = 1 } = req.query;
  if (!city || !checkIn || !checkOut) {
    return res.status(400).json({ error: 'city, checkIn, and checkOut are required' });
  }
  try {
    const results = await searchHotels({ city, checkIn, checkOut, guests: parseInt(guests), rooms: parseInt(rooms) });
    res.json({ city, checkIn, checkOut, guests, rooms, count: results.length, results });
  } catch (err) {
    console.error('[HotelController]', err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { getHotels };
