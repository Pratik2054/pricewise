const cache = new Map();
const TTL = 15 * 60 * 1000;

function getCached(key) {
  const e = cache.get(key);
  return e && Date.now() - e.ts < TTL ? e.data : null;
}
function setCached(key, data) {
  cache.set(key, { data, ts: Date.now() });
}

const STATION_CODES = {
  'mumbai': 'CSTM', 'delhi': 'NDLS', 'bangalore': 'SBC', 'bengaluru': 'SBC',
  'chennai': 'MAS', 'kolkata': 'HWH', 'hyderabad': 'SC', 'pune': 'PUNE',
  'ahmedabad': 'ADI', 'jaipur': 'JP', 'lucknow': 'LKO', 'surat': 'ST',
  'nagpur': 'NGP', 'bhopal': 'BPL', 'patna': 'PNBE', 'kochi': 'ERS',
  'goa': 'MAO', 'chandigarh': 'CDG', 'amritsar': 'ASR', 'agra': 'AF',
  'varanasi': 'BSB', 'indore': 'INDB', 'coimbatore': 'CBE',
};

const TRAINS = [
  { name: 'Rajdhani Express',    number: '12951', type: 'Rajdhani',  classes: ['3A','2A','1A'] },
  { name: 'Shatabdi Express',    number: '12001', type: 'Shatabdi',  classes: ['CC','EC'] },
  { name: 'Duronto Express',     number: '12213', type: 'Duronto',   classes: ['SL','3A','2A'] },
  { name: 'Garib Rath Express',  number: '12909', type: 'GaribRath', classes: ['3A'] },
  { name: 'Superfast Express',   number: '12617', type: 'SF Express', classes: ['SL','3A','2A','1A'] },
  { name: 'Vande Bharat Express',number: '22436', type: 'Vande Bharat', classes: ['CC','EC'] },
  { name: 'Jan Shatabdi',        number: '12073', type: 'Jan Shatabdi', classes: ['2S','CC'] },
  { name: 'Humsafar Express',    number: '12595', type: 'Humsafar',  classes: ['3A'] },
  { name: 'Tejas Express',       number: '82501', type: 'Tejas',     classes: ['CC','EC'] },
  { name: 'Mail Express',        number: '11301', type: 'Mail',      classes: ['SL','2S','3A','2A'] },
];

const CLASS_BASE_PRICE = { 'SL': 300, '2S': 150, '3A': 700, '2A': 1100, '1A': 1900, 'CC': 600, 'EC': 1200 };
const CLASS_FULL = {
  'SL': 'Sleeper', '2S': 'Second Sitting', '3A': 'AC 3-Tier',
  '2A': 'AC 2-Tier', '1A': 'AC First Class', 'CC': 'Chair Car', 'EC': 'Executive Chair Car',
};

function toIxigoDate(dateStr) {
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2,'0')}${String(d.getMonth()+1).padStart(2,'0')}${d.getFullYear()}`;
}

function addHours(time, hrs) {
  const [h, m] = time.split(':').map(Number);
  const totalMin = h * 60 + m + Math.round(hrs * 60);
  return `${String(Math.floor(totalMin / 60) % 24).padStart(2,'0')}:${String(totalMin % 60).padStart(2,'0')}`;
}

async function searchTrains({ from, to, date, travelClass = 'SL' }) {
  const cacheKey = `trains:${from}:${to}:${date}:${travelClass}`;
  const cached = getCached(cacheKey);
  if (cached) { console.log(`[Trains] Cache hit`); return cached; }

  const fromCode = STATION_CODES[from.toLowerCase()] || from.toUpperCase().slice(0, 4);
  const toCode   = STATION_CODES[to.toLowerCase()]   || to.toUpperCase().slice(0, 4);
  const ixigoDate = toIxigoDate(date);

  const departureTimes = ['06:00','07:15','09:30','11:00','14:00','16:45','18:30','20:00','21:30','23:00'];

  const shuffled = [...TRAINS].sort(() => Math.random() - 0.5);

  const results = shuffled.slice(0, 7 + Math.floor(Math.random() * 3)).map((train, idx) => {
    const depTime = departureTimes[idx % departureTimes.length];
    const durationHrs = 4 + Math.random() * 20;
    const arrTime = addHours(depTime, durationHrs);
    const durationStr = `${Math.floor(durationHrs)}h ${Math.round((durationHrs % 1) * 60)}m`;
    const availClasses = train.classes;

    const classPrices = availClasses.reduce((acc, cls) => {
      const base = CLASS_BASE_PRICE[cls] || 500;
      const factor = 1 + (durationHrs / 40);
      acc[cls] = {
        code: cls,
        name: CLASS_FULL[cls] || cls,
        price: Math.round(base * factor * (0.9 + Math.random() * 0.3)),
        available: Math.floor(Math.random() * 60) + 1,
      };
      return acc;
    }, {});

    const cheapestClass = availClasses.reduce((min, cls) =>
      classPrices[cls].price < classPrices[min].price ? cls : min, availClasses[0]);
    const price = classPrices[cheapestClass].price;

    // ixigo pre-fills source, destination and date — deepest available train link
    const ixigoUrl       = `https://www.ixigo.com/trains/search/ticket/${fromCode}/${toCode}/${ixigoDate}`;
    // ConfirmTkt also supports pre-filled route + date search
    const confirmTktUrl  = `https://www.confirmtkt.com/train/search/${fromCode}/${toCode}/${date}`;
    // RailYatri pre-filled search
    const railYatriUrl   = `https://www.railyatri.in/trains/${fromCode}-${toCode}?journey_date=${date}`;

    return {
      id: `train-${train.number}-${idx}`,
      trainNumber: train.number,
      trainName: train.name,
      trainType: train.type,
      from: { code: fromCode, city: from, time: depTime },
      to: { code: toCode, city: to, time: arrTime },
      duration: durationStr,
      durationMinutes: Math.round(durationHrs * 60),
      classes: classPrices,
      price,
      providers: [
        { name: 'ixigo',       price,                                      url: ixigoUrl,      logo: 'https://www.google.com/s2/favicons?domain=ixigo.com&sz=64',       linkType: 'search' },
        { name: 'ConfirmTkt',  price: price + Math.floor(Math.random()*30), url: confirmTktUrl, logo: 'https://www.google.com/s2/favicons?domain=confirmtkt.com&sz=64', linkType: 'search' },
        { name: 'RailYatri',   price: price + Math.floor(Math.random()*20), url: railYatriUrl,  logo: 'https://www.google.com/s2/favicons?domain=railyatri.in&sz=64',   linkType: 'search' },
      ],
    };
  }).sort((a, b) => a.price - b.price);

  setCached(cacheKey, results);
  console.log(`[Trains] Generated ${results.length} results for ${from} → ${to}`);
  return results;
}

module.exports = { searchTrains };
