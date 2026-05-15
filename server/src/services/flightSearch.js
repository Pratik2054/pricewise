const axios = require('axios');

const HOST = 'sky-scrapper.p.rapidapi.com';

const AIRLINES = [
  { name: 'IndiGo',      code: '6E', logo: 'https://www.google.com/s2/favicons?domain=goindigo.in&sz=64' },
  { name: 'Air India',   code: 'AI', logo: 'https://www.google.com/s2/favicons?domain=airindia.com&sz=64' },
  { name: 'SpiceJet',    code: 'SG', logo: 'https://www.google.com/s2/favicons?domain=spicejet.com&sz=64' },
  { name: 'Vistara',     code: 'UK', logo: 'https://www.google.com/s2/favicons?domain=airvistara.com&sz=64' },
  { name: 'Go First',    code: 'G8', logo: 'https://www.google.com/s2/favicons?domain=gofirst.in&sz=64' },
  { name: 'AirAsia',     code: 'I5', logo: 'https://www.google.com/s2/favicons?domain=airasia.com&sz=64' },
  { name: 'Akasa Air',   code: 'QP', logo: 'https://www.google.com/s2/favicons?domain=akasaair.com&sz=64' },
];

const AIRPORT_CODES = {
  'mumbai': 'BOM', 'delhi': 'DEL', 'bangalore': 'BLR', 'bengaluru': 'BLR',
  'chennai': 'MAA', 'kolkata': 'CCU', 'hyderabad': 'HYD', 'pune': 'PNQ',
  'ahmedabad': 'AMD', 'goa': 'GOI', 'jaipur': 'JAI', 'lucknow': 'LKO',
  'amritsar': 'ATQ', 'kochi': 'COK', 'coimbatore': 'CJB', 'srinagar': 'SXR',
  'bhopal': 'BHO', 'nagpur': 'NAG', 'patna': 'PAT', 'varanasi': 'VNS',
};

function buildProviderUrls(fromCode, toCode, date, price) {
  const d = new Date(date);
  const mmtDate = `${String(d.getDate()).padStart(2,'0')}${String(d.getMonth()+1).padStart(2,'0')}${d.getFullYear()}`;
  const skyDate = date.replace(/-/g, '').slice(2);
  return [
    { name: 'MakeMyTrip', price, logo: 'https://www.google.com/s2/favicons?domain=makemytrip.com&sz=64',
      url: `https://www.makemytrip.com/flight/search?tripType=O&itinerary=${fromCode}-${toCode}-${mmtDate}&paxType=A-1_C-0_I-0&cabinClass=E&ccde=IN&lang=eng` },
    { name: 'Skyscanner', price: price + Math.floor(Math.random() * 200), logo: 'https://www.google.com/s2/favicons?domain=skyscanner.co.in&sz=64',
      url: `https://www.skyscanner.co.in/transport/flights/${fromCode}/${toCode}/${skyDate}/` },
    { name: 'Goibibo', price: price + Math.floor(Math.random() * 300), logo: 'https://www.google.com/s2/favicons?domain=goibibo.com&sz=64',
      url: `https://www.goibibo.com/flights/search/${fromCode}/${toCode}/${date.replace(/-/g,'')}/1/0/0/E/` },
  ];
}

function generateMockFlights(from, to, date) {
  const fromCode = AIRPORT_CODES[from.toLowerCase()] || from.toUpperCase().slice(0,3);
  const toCode   = AIRPORT_CODES[to.toLowerCase()]   || to.toUpperCase().slice(0,3);
  const times = [['06:10','08:25'],['08:00','10:15'],['10:30','12:45'],['12:00','14:20'],['14:30','16:50'],['16:00','18:15'],['18:30','20:45'],['20:00','22:10'],['22:30','00:45']];
  const shuffled = [...AIRLINES].sort(() => Math.random() - 0.5).slice(0, 5 + Math.floor(Math.random()*3));
  return shuffled.map((airline, i) => {
    const [dep, arr] = times[i % times.length];
    const stops = Math.random() > 0.7 ? 1 : 0;
    const durationMin = stops ? 180 + Math.floor(Math.random()*120) : 90 + Math.floor(Math.random()*90);
    const price = 3500 + Math.floor(Math.random() * 12000);
    return {
      id: `mock-${airline.code}-${i}`,
      airline: airline.name,
      airlineCode: airline.code,
      airlineLogo: airline.logo,
      flightNumber: `${airline.code}${100 + Math.floor(Math.random()*900)}`,
      from: { code: fromCode, city: from, time: dep },
      to: { code: toCode, city: to, time: arr },
      duration: `${Math.floor(durationMin/60)}h ${durationMin%60}m`,
      durationMinutes: durationMin,
      stops,
      price,
      providers: buildProviderUrls(fromCode, toCode, date, price),
    };
  }).sort((a,b) => a.price - b.price);
}

const cache = new Map();
const TTL = 20 * 60 * 1000;

function getCached(key) {
  const e = cache.get(key);
  return e && Date.now() - e.ts < TTL ? e.data : null;
}
function setCached(key, data) {
  cache.set(key, { data, ts: Date.now() });
  if (cache.size > 100) cache.delete(cache.keys().next().value);
}

function fmt(minutes) {
  if (!minutes) return 'N/A';
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

async function searchAirport(query) {
  const key = `airport:${query.toLowerCase()}`;
  const cached = getCached(key);
  if (cached) return cached;
  const { data } = await axios.get(`https://${HOST}/api/v1/flights/searchAirport`, {
    params: { query, locale: 'en-US' },
    headers: { 'X-RapidAPI-Key': process.env.RAPIDAPI_KEY, 'X-RapidAPI-Host': HOST },
    timeout: 8000,
  });
  const result = data?.data || [];
  setCached(key, result);
  return result;
}

async function searchFlightsLive({ from, to, date, adults = 1, cabinClass = 'economy' }) {
  const cacheKey = `flights:${from}:${to}:${date}:${adults}:${cabinClass}`;
  const cached = getCached(cacheKey);
  if (cached) { console.log(`[Flights] Cache hit`); return cached; }

  const [fromList, toList] = await Promise.all([searchAirport(from), searchAirport(to)]);
  if (!fromList.length || !toList.length) {
    throw new Error(`Airport not found for: ${!fromList.length ? from : to}`);
  }

  const fa = fromList[0];
  const ta = toList[0];
  console.log(`[Flights] Searching ${fa.skyId} → ${ta.skyId} on ${date}`);

  const { data } = await axios.get(`https://${HOST}/api/v2/flights/searchFlights`, {
    params: {
      originSkyId: fa.skyId,
      destinationSkyId: ta.skyId,
      originEntityId: fa.entityId,
      destinationEntityId: ta.entityId,
      date,
      adults: String(adults),
      cabinClass,
      currency: 'INR',
      market: 'IN',
      locale: 'en-IN',
      countryCode: 'IN',
    },
    headers: { 'X-RapidAPI-Key': process.env.RAPIDAPI_KEY, 'X-RapidAPI-Host': HOST },
    timeout: 25000,
  });

  const itineraries = data?.data?.itineraries || [];
  console.log(`[Flights] Got ${itineraries.length} itineraries`);

  const results = itineraries.slice(0, 20).map((it) => {
    const leg = it.legs?.[0];
    if (!leg) return null;
    const price = Math.round(it.price?.raw || 0);
    if (!price) return null;

    const airline = leg.carriers?.marketing?.[0];
    const providers = (it.pricingOptions || []).slice(0, 4).map((opt) => ({
      name: opt.agents?.[0]?.name || 'Book',
      price: Math.round(opt.price?.raw || price),
      url: opt.url || it.deeplink || null,
      logo: opt.agents?.[0]?.logoUrl || '',
    })).filter((p) => p.url);

    if (!providers.length && it.deeplink) {
      providers.push({ name: 'Book Now', price, url: it.deeplink, logo: '' });
    }
    if (!providers.length) return null;

    return {
      id: it.id || `f-${Math.random().toString(36).slice(2)}`,
      airline: airline?.name || 'Airline',
      airlineCode: airline?.alternateId || '',
      airlineLogo: airline?.logoUrl || '',
      flightNumber: `${airline?.alternateId || ''}${leg.segments?.[0]?.flightNumber || ''}`,
      from: {
        code: leg.origin?.displayCode || '',
        city: leg.origin?.city || from,
        time: (leg.departure || '').substring(11, 16),
      },
      to: {
        code: leg.destination?.displayCode || '',
        city: leg.destination?.city || to,
        time: (leg.arrival || '').substring(11, 16),
      },
      duration: fmt(leg.durationInMinutes),
      durationMinutes: leg.durationInMinutes || 0,
      stops: leg.stopCount || 0,
      price,
      providers,
    };
  }).filter(Boolean).sort((a, b) => a.price - b.price);

  setCached(cacheKey, results);
  return results;
}

async function searchFlights(params) {
  try {
    return await searchFlightsLive(params);
  } catch (err) {
    console.warn(`[Flights] Live API failed (${err.message}), using mock data`);
    const results = generateMockFlights(params.from, params.to, params.date);
    return results;
  }
}

module.exports = { searchFlights };
