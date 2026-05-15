const cache = new Map();
const TTL = 15 * 60 * 1000;

function getCached(key) {
  const e = cache.get(key);
  return e && Date.now() - e.ts < TTL ? e.data : null;
}
function setCached(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

const OPERATORS = [
  { name: 'SRS Travels',      type: 'AC Sleeper',    rating: 4.2, amenities: ['WiFi', 'Charging', 'Blanket'] },
  { name: 'VRL Travels',      type: 'AC Seater',     rating: 4.0, amenities: ['Charging', 'Water'] },
  { name: 'KSRTC',            type: 'Non-AC Sleeper', rating: 3.8, amenities: ['Pillow'] },
  { name: 'Orange Travels',   type: 'AC Sleeper',    rating: 4.3, amenities: ['WiFi', 'Charging', 'Blanket', 'Movie'] },
  { name: 'IntrCity SmartBus',type: 'AC Seater',     rating: 4.5, amenities: ['WiFi', 'Charging', 'Snacks'] },
  { name: 'Neeta Travels',    type: 'AC Sleeper',    rating: 4.1, amenities: ['Charging', 'Blanket'] },
  { name: 'Paulo Travels',    type: 'AC Seater/Sleeper', rating: 4.0, amenities: ['Charging', 'Water'] },
  { name: 'Parveen Travels',  type: 'Non-AC Seater', rating: 3.6, amenities: [] },
  { name: 'Kallada Travels',  type: 'AC Sleeper',    rating: 4.4, amenities: ['WiFi', 'Charging', 'Blanket'] },
  { name: 'National Travels', type: 'AC Seater',     rating: 3.9, amenities: ['Charging'] },
];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const CITY_SLUG = {
  'mumbai':'mumbai', 'delhi':'new-delhi', 'new delhi':'new-delhi',
  'bangalore':'bangalore', 'bengaluru':'bangalore',
  'chennai':'chennai', 'kolkata':'kolkata', 'hyderabad':'hyderabad',
  'pune':'pune', 'ahmedabad':'ahmedabad', 'jaipur':'jaipur',
  'goa':'goa', 'surat':'surat', 'nagpur':'nagpur', 'lucknow':'lucknow',
  'agra':'agra', 'amritsar':'amritsar', 'chandigarh':'chandigarh',
  'kochi':'kochi', 'coimbatore':'coimbatore', 'madurai':'madurai',
  'bhopal':'bhopal', 'indore':'indore', 'varanasi':'varanasi',
  'visakhapatnam':'visakhapatnam', 'vizag':'visakhapatnam',
};

function toRedBusSlug(city) {
  return CITY_SLUG[city.toLowerCase()] || city.toLowerCase().replace(/\s+/g, '-');
}

// RedBus requires DD-Mon-YYYY, e.g. 10-May-2026
function toRedBusDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${String(d).padStart(2,'0')}-${MONTHS[m-1]}-${y}`;
}

// AbhiBus requires DD-MM-YYYY, e.g. 10-05-2026
function toAbhiBusDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${d}-${m}-${y}`;
}

function randomTime(start, spread) {
  const h = (start + Math.floor(Math.random() * spread)) % 24;
  const m = Math.random() > 0.5 ? 30 : 0;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function addHours(time, hours) {
  const [h, m] = time.split(':').map(Number);
  const totalMin = h * 60 + m + Math.round(hours * 60);
  return `${String(Math.floor(totalMin / 60) % 24).padStart(2, '0')}:${String(totalMin % 60).padStart(2, '0')}`;
}

async function searchBuses({ from, to, date }) {
  const cacheKey = `buses:${from}:${to}:${date}`;
  const cached = getCached(cacheKey);
  if (cached) { console.log(`[Buses] Cache hit`); return cached; }

  const fromSlug = toRedBusSlug(from);
  const toSlug   = toRedBusSlug(to);
  // Add REDBUS_AFFILIATE_ID to .env once approved at redbus.in/info/affiliates
  const affiliateTag = process.env.REDBUS_AFFILIATE_ID ? `&utm_source=${process.env.REDBUS_AFFILIATE_ID}&utm_medium=affiliate` : '';
  const redBusUrl  = `https://www.redbus.in/bus-tickets/${fromSlug}-to-${toSlug}?onward=${toRedBusDate(date)}${affiliateTag}`;
  const abhiBusUrl = `https://www.abhibus.com/bus-bookings/${fromSlug}-to-${toSlug}/${toAbhiBusDate(date)}/1`;

  const shuffled = [...OPERATORS].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 6 + Math.floor(Math.random() * 4));

  const results = selected.map((op, idx) => {
    const basePrice = 350 + Math.floor(Math.random() * 1500);
    const departureTimes = ['06', '08', '10', '14', '18', '20', '22', '23'];
    const depHour = parseInt(departureTimes[idx % departureTimes.length]);
    const depTime = `${String(depHour).padStart(2, '0')}:${Math.random() > 0.5 ? '30' : '00'}`;
    const durationHrs = 4 + Math.random() * 8;
    const arrTime = addHours(depTime, durationHrs);
    const durationStr = `${Math.floor(durationHrs)}h ${durationHrs % 1 > 0 ? '30' : '00'}m`;
    const seatsLeft = Math.floor(Math.random() * 30) + 1;

    return {
      id: `bus-${idx}-${Date.now()}`,
      operator: op.name,
      busType: op.type,
      rating: op.rating,
      amenities: op.amenities,
      from: { city: from, time: depTime },
      to: { city: to, time: arrTime },
      duration: durationStr,
      durationMinutes: Math.round(durationHrs * 60),
      seatsLeft,
      price: basePrice,
      providers: [
        { name: 'RedBus',  price: basePrice,                                   url: redBusUrl,  logo: 'https://www.google.com/s2/favicons?domain=redbus.in&sz=64',   linkType: 'search' },
        { name: 'AbhiBus', price: basePrice + Math.floor(Math.random() * 50),  url: abhiBusUrl, logo: 'https://www.google.com/s2/favicons?domain=abhibus.com&sz=64', linkType: 'search' },
      ],
    };
  }).sort((a, b) => a.price - b.price);

  setCached(cacheKey, results);
  console.log(`[Buses] Generated ${results.length} results for ${from} → ${to}`);
  return results;
}

module.exports = { searchBuses };
