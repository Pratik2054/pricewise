import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchFlights } from '../services/api';
import FlightCard from '../components/FlightCard';
import PriceInsights from '../components/PriceInsights';
import RouteMap from '../components/RouteMap';
import DetailDrawer from '../components/DetailDrawer';
import CompareDrawer from '../components/CompareDrawer';
import { useHistory } from '../context/HistoryContext';
import { useAi } from '../context/AiContext';
import ShareButton from '../components/ShareButton';

const CABIN_CLASSES = [
  { value: 'economy', label: 'Economy' },
  { value: 'premium_economy', label: 'Premium Economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First Class' },
];

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Goa'];

function SkeletonFlight() {
  return (
    <div className="card-premium p-5 dark:bg-slate-800 dark:border-slate-700">
      {/* Top action row */}
      <div className="flex items-center justify-between mb-3">
        <div className="w-20 h-5 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
        <div className="flex gap-1.5">
          <div className="w-24 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-full animate-pulse" />
        </div>
      </div>
      {/* Airline + price */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-3">
          <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse" />
          <div className="space-y-1.5 pt-0.5">
            <div className="w-28 h-3.5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="w-16 h-2.5 bg-slate-100 dark:bg-slate-600 rounded animate-pulse" />
          </div>
        </div>
        <div className="text-right space-y-1">
          <div className="w-24 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse ml-auto" />
          <div className="w-14 h-2.5 bg-slate-100 dark:bg-slate-600 rounded ml-auto animate-pulse" />
        </div>
      </div>
      {/* Route */}
      <div className="h-16 bg-slate-50 dark:bg-slate-700/40 rounded-xl animate-pulse mb-4" />
      {/* Providers */}
      <div className="border-t border-slate-100 dark:border-slate-700 pt-3 space-y-2.5">
        {[0, 1].map(i => (
          <div key={i} className="flex justify-between items-center">
            <div className="w-20 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
            <div className="flex gap-2 items-center">
              <div className="w-16 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              <div className="w-16 h-7 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FlightResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [from, setFrom]     = useState(searchParams.get('from') || '');
  const [to, setTo]         = useState(searchParams.get('to') || '');
  const [date, setDate]     = useState(searchParams.get('date') || '');
  const [adults, setAdults] = useState(parseInt(searchParams.get('adults') || '1'));
  const [cabin, setCabin]   = useState(searchParams.get('class') || 'economy');

  const [results, setResults]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [filterStops, setFilterStops] = useState('any');
  const [sortBy, setSortBy]           = useState('price');
  const [maxPrice, setMaxPrice]       = useState(50000);
  const [detailItem, setDetailItem]   = useState(null);
  const [compareItems, setCompareItems] = useState([]);
  const { addEntry } = useHistory();
  const { setAiContext } = useAi();
  const savedKey = useRef('');

  function handleCompare(id, data) {
    setCompareItems(prev =>
      prev.find(i => i.id === id)
        ? prev.filter(i => i.id !== id)
        : prev.length < 3 ? [...prev, { id, data }] : prev
    );
  }

  const doSearch = useCallback(async (f, t, d, a, c) => {
    if (!f || !t || !d) return;
    setLoading(true);
    setError('');
    try {
      const data = await searchFlights({ from: f, to: t, date: d, adults: a, class: c });
      setResults(data.results || []);
      if (data.results?.length) setAiContext({ type: 'flight', results: data.results });
      const key = `${f}-${t}-${d}-${a}-${c}`;
      if (key !== savedKey.current) { savedKey.current = key; addEntry('flight', { from: f, to: t, date: d, adults: a, class: c }); }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Search failed. Try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [addEntry]);

  useEffect(() => {
    doSearch(
      searchParams.get('from'), searchParams.get('to'),
      searchParams.get('date'), parseInt(searchParams.get('adults') || '1'),
      searchParams.get('class') || 'economy'
    );
  }, [searchParams, doSearch]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&adults=${adults}&class=${cabin}`);
  }

  const filtered = results
    .filter((f) => filterStops === 'any' || String(f.stops) === filterStops)
    .filter((f) => f.price <= maxPrice)
    .sort((a, b) => sortBy === 'price' ? a.price - b.price : a.durationMinutes - b.durationMinutes);

  const priceMax = results.length ? Math.max(...results.map((r) => r.price)) : 50000;

  return (
    <>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Search bar */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)' }} className="py-6 px-4">
        <form onSubmit={handleSearch} className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-slate-400 font-bold uppercase">From</label>
              <input value={from} onChange={(e) => setFrom(e.target.value)} list="from-cities"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-indigo-400" placeholder="City or airport" />
              <datalist id="from-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-slate-400 font-bold uppercase">To</label>
              <input value={to} onChange={(e) => setTo(e.target.value)} list="to-cities"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-indigo-400" placeholder="City or airport" />
              <datalist id="to-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-slate-400 font-bold uppercase">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-indigo-400" />
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-slate-400 font-bold uppercase">Travellers</label>
              <select value={`${adults} ${cabin}`} onChange={(e) => { const [a, ...c] = e.target.value.split(' '); setAdults(parseInt(a)); setCabin(c.join(' ')); }}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-indigo-400">
                {[1,2,3,4,5,6].map((n) => CABIN_CLASSES.map((cls) => (
                  <option key={`${n}-${cls.value}`} value={`${n} ${cls.value}`}>{n} Adult · {cls.label}</option>
                )))}
              </select>
            </div>
            <button type="submit" className="btn-gradient rounded-xl text-sm font-bold py-3 mt-2">
              Search Flights
            </button>
          </div>
        </form>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">
        {/* Filters */}
        <aside className="w-52 shrink-0 hidden md:block space-y-4">
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Stops</p>
            {[['any','Any'],['0','Non-stop'],['1','1 Stop'],['2','2+ Stops']].map(([v,l]) => (
              <label key={v} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="stops" value={v} checked={filterStops === v} onChange={() => setFilterStops(v)} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">{l}</span>
              </label>
            ))}
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Max Price</p>
            <p className="text-lg font-black text-indigo-700 mb-2">₹{maxPrice.toLocaleString('en-IN')}</p>
            <input type="range" min={1000} max={priceMax || 50000} step={500} value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-indigo-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>₹1K</span><span>₹{Math.round((priceMax || 50000) / 1000)}K</span>
            </div>
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Sort By</p>
            {[['price','Lowest Price'],['duration','Shortest Duration']].map(([v,l]) => (
              <label key={v} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="sort" value={v} checked={sortBy === v} onChange={() => setSortBy(v)} className="accent-indigo-600" />
                <span className="text-sm text-slate-700">{l}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {!loading && results.length > 0 && (
            <div className="mb-4">
              <RouteMap from={searchParams.get('from')} to={searchParams.get('to')} type="flight" count={filtered.length} />
              <div className="flex justify-end mt-2"><ShareButton title={`Flights ${searchParams.get('from')} → ${searchParams.get('to')} — PriceWise`}/></div>
            </div>
          )}
          {!loading && results.length > 0 && <PriceInsights results={results} label="flight" />}
          {loading && (
            <div className="space-y-4">{[...Array(4)].map((_, i) => <SkeletonFlight key={i} />)}</div>
          )}

          {!loading && error && (
            <div className="card-premium p-8 text-center">
              <div className="text-4xl mb-3">✈️</div>
              <p className="font-bold text-slate-800 mb-1">No flights found</p>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && results.length > 0 && (
            <div className="card-premium p-8 text-center">
              <p className="text-slate-500">No flights match your filters. Try adjusting them.</p>
            </div>
          )}

          {!loading && !error && filtered.length === 0 && results.length === 0 && !loading && (
            <div className="card-premium p-8 text-center">
              <div className="text-5xl mb-3">✈️</div>
              <p className="font-bold text-slate-700">Search for flights above</p>
            </div>
          )}

          <AnimatePresence>
            <div className="space-y-4">
              {filtered.map((flight, i) => (
                <motion.div key={flight.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}>
                  <FlightCard
                    flight={flight}
                    isCheapest={i === 0 && sortBy === 'price'}
                    isFastest={flight.durationMinutes === Math.min(...filtered.map(f=>f.durationMinutes))}
                    onDetails={setDetailItem}
                    isCompared={compareItems.some(c => c.id === flight.id)}
                    onCompare={() => handleCompare(flight.id, flight)}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </div>

    {detailItem && (
      <DetailDrawer item={detailItem} type="flight" onClose={() => setDetailItem(null)} />
    )}
    <CompareDrawer
      items={compareItems}
      type="flight"
      onRemove={(id) => setCompareItems(prev => prev.filter(i => i.id !== id))}
      onClear={() => setCompareItems([])}
    />
    </>
  );
}
