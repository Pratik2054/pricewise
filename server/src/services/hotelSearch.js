const cache = new Map();
const TTL = 15 * 60 * 1000;
function getCached(k) { const e = cache.get(k); return e && Date.now()-e.ts < TTL ? e.data : null; }
function setCached(k, d) { cache.set(k, { data: d, ts: Date.now() }); }

const HOTELS = [
  { name: 'OYO Rooms',       brand: 'OYO',       stars: 2, type: 'Budget',   amenities: ['WiFi', 'AC', 'TV'] },
  { name: 'Ibis Hotel',      brand: 'Ibis',       stars: 3, type: 'Standard', amenities: ['WiFi', 'AC', 'Gym', 'Restaurant'] },
  { name: 'Lemon Tree Hotel',brand: 'Lemon Tree', stars: 3, type: 'Standard', amenities: ['WiFi', 'AC', 'Pool', 'Restaurant'] },
  { name: 'Radisson Blu',    brand: 'Radisson',   stars: 5, type: 'Luxury',   amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar'] },
  { name: 'Taj Hotel',       brand: 'Taj',        stars: 5, type: 'Luxury',   amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar', 'Concierge'] },
  { name: 'Holiday Inn',     brand: 'IHG',        stars: 4, type: 'Premium',  amenities: ['WiFi', 'Pool', 'Gym', 'Restaurant'] },
  { name: 'Marriott',        brand: 'Marriott',   stars: 5, type: 'Luxury',   amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar'] },
  { name: 'FabHotel',        brand: 'FabHotel',   stars: 2, type: 'Budget',   amenities: ['WiFi', 'AC'] },
  { name: 'Treebo Hotels',   brand: 'Treebo',     stars: 3, type: 'Standard', amenities: ['WiFi', 'AC', 'TV', 'Breakfast'] },
  { name: 'The Oberoi',      brand: 'Oberoi',     stars: 5, type: 'Luxury',   amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Butler'] },
  { name: 'Hyatt Regency',   brand: 'Hyatt',      stars: 5, type: 'Luxury',   amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant'] },
  { name: 'Ginger Hotels',   brand: 'Ginger',     stars: 3, type: 'Standard', amenities: ['WiFi', 'AC', 'Gym', 'Restaurant'] },
];

const PLATFORMS = [
  { name: 'MakeMyTrip', url: 'https://www.makemytrip.com/hotels' },
  { name: 'Booking.com', url: 'https://www.booking.com' },
  { name: 'Goibibo',    url: 'https://www.goibibo.com/hotels' },
  { name: 'Agoda',      url: 'https://www.agoda.com' },
];

function seed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = Math.imul(31, h) + str.charCodeAt(i) | 0; }
  return Math.abs(h);
}

function rng(s, max) { return ((s * 1664525 + 1013904223) >>> 0) % max; }

function nightCount(checkIn, checkOut) {
  const a = new Date(checkIn), b = new Date(checkOut);
  return Math.max(1, Math.round((b - a) / 86400000));
}

function basePricePerNight(hotel, city) {
  const cityMultiplier = { mumbai: 1.4, delhi: 1.3, bangalore: 1.2, hyderabad: 1.1, chennai: 1.1, goa: 1.3, jaipur: 1.1, pune: 1.0 };
  const typeBase = { Budget: 800, Standard: 2500, Premium: 5000, Luxury: 12000 };
  const cm = cityMultiplier[city.toLowerCase()] || 1.0;
  return Math.round(typeBase[hotel.type] * cm);
}

async function searchHotels({ city, checkIn, checkOut, guests = 1, rooms = 1 }) {
  const key = `${city}-${checkIn}-${checkOut}-${guests}-${rooms}`;
  const cached = getCached(key);
  if (cached) return cached;

  const nights = nightCount(checkIn, checkOut);
  const results = HOTELS.map((hotel, idx) => {
    const s = seed(`${hotel.name}-${city}-${checkIn}`);
    const pricePerNight = basePricePerNight(hotel, city) + rng(s, Math.round(basePricePerNight(hotel, city) * 0.3)) - Math.round(basePricePerNight(hotel, city) * 0.15);
    const totalPrice = pricePerNight * nights * rooms;
    const rating = Number((3.5 + rng(s + 1, 15) * 0.1).toFixed(1));
    const reviewCount = 50 + rng(s + 2, 950);
    const discount = rng(s + 3, 4) === 0 ? (10 + rng(s + 4, 30)) : 0;
    const originalPrice = discount ? Math.round(pricePerNight / (1 - discount / 100)) : null;

    const providers = PLATFORMS.map((p, pi) => {
      const pSeed = seed(`${hotel.name}-${p.name}-${checkIn}`);
      const pVariance = rng(pSeed, Math.round(pricePerNight * 0.12));
      const pPrice = pricePerNight + (pi % 2 === 0 ? pVariance : -Math.round(pVariance / 2));
      return {
        name: p.name,
        pricePerNight: Math.max(Math.round(pPrice), 500),
        totalPrice: Math.max(Math.round(pPrice), 500) * nights * rooms,
        url: `${p.url}?q=${encodeURIComponent(city)}&checkin=${checkIn}&checkout=${checkOut}`,
      };
    }).sort((a, b) => a.pricePerNight - b.pricePerNight);

    return {
      id: `hotel-${idx}-${key}`,
      name: `${hotel.name} ${city}`,
      brand: hotel.brand,
      stars: hotel.stars,
      type: hotel.type,
      rating,
      reviewCount,
      pricePerNight,
      totalPrice,
      originalPricePerNight: originalPrice,
      discount,
      nights,
      rooms,
      guests,
      amenities: hotel.amenities,
      location: `${city} City Centre`,
      providers,
      freeCancellation: rng(s + 5, 3) > 0,
      breakfastIncluded: rng(s + 6, 4) === 0,
    };
  });

  results.sort((a, b) => a.pricePerNight - b.pricePerNight);
  setCached(key, results);
  return results;
}

module.exports = { searchHotels };
