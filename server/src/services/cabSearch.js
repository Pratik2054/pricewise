const CITY_DISTANCES = {
  'mumbai-pune': 150, 'mumbai-nashik': 165, 'mumbai-goa': 590, 'mumbai-ahmedabad': 524,
  'delhi-agra': 206, 'delhi-jaipur': 281, 'delhi-chandigarh': 274, 'delhi-lucknow': 555,
  'bangalore-mysore': 143, 'bangalore-chennai': 350, 'bangalore-hyderabad': 570, 'bangalore-coimbatore': 360,
  'hyderabad-warangal': 140, 'hyderabad-vijayawada': 274, 'hyderabad-bangalore': 570,
  'chennai-pondicherry': 162, 'chennai-coimbatore': 497, 'chennai-bangalore': 350,
};

const CAB_TYPES = [
  { type: 'Bike',     seats: 1, pricePerKm: 3,   baseFare: 20,  providers: ['Rapido'] },
  { type: 'Auto',     seats: 3, pricePerKm: 7,   baseFare: 30,  providers: ['Rapido', 'Ola'] },
  { type: 'Mini',     seats: 4, pricePerKm: 10,  baseFare: 50,  providers: ['Ola', 'Uber', 'Rapido'] },
  { type: 'Sedan',    seats: 4, pricePerKm: 14,  baseFare: 80,  providers: ['Ola', 'Uber', 'Meru'] },
  { type: 'Prime SUV',seats: 6, pricePerKm: 18,  baseFare: 120, providers: ['Ola', 'Uber'] },
  { type: 'Luxury',   seats: 4, pricePerKm: 28,  baseFare: 200, providers: ['Uber', 'Meru'] },
];

function getDistance(from, to) {
  const key1 = `${from.toLowerCase()}-${to.toLowerCase()}`;
  const key2 = `${to.toLowerCase()}-${from.toLowerCase()}`;
  return CITY_DISTANCES[key1] || CITY_DISTANCES[key2] || 200 + Math.floor(Math.random() * 300);
}

function seed(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = Math.imul(31, h) + str.charCodeAt(i) | 0; }
  return Math.abs(h);
}

function rng(s, max) { return ((s * 1664525 + 1013904223) >>> 0) % max; }

async function searchCabs({ from, to }) {
  const distance = getDistance(from, to);
  const results = [];
  let id = 0;

  for (const cab of CAB_TYPES) {
    for (const provider of cab.providers) {
      const s = seed(`${provider}-${cab.type}-${from}-${to}`);
      const variance = 1 + (rng(s, 20) - 10) / 100;
      const price = Math.round((cab.baseFare + cab.pricePerKm * distance) * variance);
      const eta = 3 + rng(s + 1, 12);
      const surge = rng(s + 2, 10) === 0 ? (1.2 + rng(s + 3, 3) * 0.1) : 1.0;
      const finalPrice = Math.round(price * surge);
      const rating = Number((3.8 + rng(s + 4, 12) * 0.1).toFixed(1));
      const durationMins = Math.round(distance / 50 * 60) + rng(s + 5, 30);

      const bookingUrls = {
        'Ola':    `https://www.olacabs.com/`,
        'Uber':   `https://m.uber.com/ul/?action=setPickup&pickup=my_location&dropoff[formatted_address]=${encodeURIComponent(to)}`,
        'Rapido': `https://www.rapido.bike/`,
        'Meru':   `https://www.merucabs.com/`,
      };

      results.push({
        id: `cab-${id++}`,
        provider,
        cabType: cab.type,
        seats: cab.seats,
        distance,
        duration: `${Math.floor(durationMins/60)}h ${durationMins%60}m`,
        durationMins,
        price: finalPrice,
        basePrice: price,
        surge: surge > 1.0 ? Number(surge.toFixed(1)) : null,
        pricePerKm: cab.pricePerKm,
        eta,
        rating,
        bookingUrl: bookingUrls[provider] || '#',
        features: cab.type === 'Luxury' ? ['Premium', 'AC', 'WiFi'] :
                  cab.type === 'Prime SUV' ? ['AC', '6 Seats', 'Boot Space'] :
                  cab.type === 'Sedan' ? ['AC', 'Comfortable'] :
                  cab.type === 'Mini' ? ['AC', 'Compact'] :
                  cab.type === 'Auto' ? ['No AC', 'Open Sides'] : ['Fastest', 'Solo'],
      });
    }
  }

  return results.sort((a, b) => a.price - b.price);
}

module.exports = { searchCabs };
