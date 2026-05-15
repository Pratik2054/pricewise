import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchBuses } from '../services/api';
import BusCard from '../components/BusCard';
import PriceInsights from '../components/PriceInsights';
import RouteMap from '../components/RouteMap';
import DetailDrawer from '../components/DetailDrawer';
import CompareDrawer from '../components/CompareDrawer';
import { useHistory } from '../context/HistoryContext';
import { useAi } from '../context/AiContext';
import ShareButton from '../components/ShareButton';

const CITIES = ['Mumbai', 'Pune', 'Bangalore', 'Hyderabad', 'Chennai', 'Delhi', 'Goa', 'Ahmedabad', 'Surat', 'Nagpur', 'Kolkata', 'Jaipur'];

function SkeletonBus() {
  return (
    <div className="card-premium p-5 dark:bg-slate-800 dark:border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <div className="w-16 h-5 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
        <div className="flex gap-1.5">
          <div className="w-24 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
          <div className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-full animate-pulse" />
        </div>
      </div>
      <div className="flex justify-between mb-3">
        <div className="space-y-1.5">
          <div className="w-32 h-3.5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
          <div className="w-20 h-2.5 bg-slate-100 dark:bg-slate-600 rounded animate-pulse" />
        </div>
        <div className="w-20 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
      </div>
      <div className="h-14 bg-amber-50 dark:bg-amber-900/20 rounded-xl animate-pulse mb-3" />
      <div className="flex gap-2 mb-3">
        {[0,1,2,3].map(i => <div key={i} className="w-16 h-5 bg-slate-100 dark:bg-slate-700 rounded-full animate-pulse" />)}
      </div>
      <div className="border-t border-slate-100 dark:border-slate-700 pt-3 space-y-2">
        {[0,1].map(i => (
          <div key={i} className="flex justify-between items-center">
            <div className="w-20 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="w-16 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              <div className="w-16 h-7 bg-amber-100 dark:bg-amber-900/30 rounded-lg animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BusResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo]     = useState(searchParams.get('to') || '');
  const [date, setDate] = useState(searchParams.get('date') || '');

  const [results, setResults]           = useState([]);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState('');
  const [filterType, setFilterType]     = useState('any');
  const [sortBy, setSortBy]             = useState('price');
  const [maxPrice, setMaxPrice]         = useState(5000);
  const [detailItem, setDetailItem]     = useState(null);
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

  const doSearch = useCallback(async (f, t, d) => {
    if (!f || !t || !d) return;
    setLoading(true); setError('');
    try {
      const data = await searchBuses({ from: f, to: t, date: d });
      setResults(data.results || []);
      if (data.results?.length) {
        setMaxPrice(Math.max(...data.results.map((r) => r.price)));
        setAiContext({ type: 'bus', results: data.results });
      }
      const key = `${f}-${t}-${d}`;
      if (key !== savedKey.current) { savedKey.current = key; addEntry('bus', { from: f, to: t, date: d }); }
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
    } finally { setLoading(false); }
  }, [addEntry]);

  useEffect(() => {
    doSearch(searchParams.get('from'), searchParams.get('to'), searchParams.get('date'));
  }, [searchParams, doSearch]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/buses?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}`);
  }

  const busTypes = [...new Set(results.map((r) => r.busType))];
  const filtered = results
    .filter((b) => filterType === 'any' || b.busType === filterType)
    .filter((b) => b.price <= maxPrice)
    .sort((a, b) => sortBy === 'price' ? a.price - b.price : sortBy === 'duration' ? a.durationMinutes - b.durationMinutes : b.rating - a.rating);

  return (
    <>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Search bar */}
      <div style={{ background: 'linear-gradient(135deg, #78350f 0%, #92400e 100%)' }} className="py-6 px-4">
        <form onSubmit={handleSearch} className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-amber-200 font-bold uppercase">From</label>
              <input value={from} onChange={(e) => setFrom(e.target.value)} list="bus-from"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-amber-400" placeholder="Departure city" />
              <datalist id="bus-from">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-amber-200 font-bold uppercase">To</label>
              <input value={to} onChange={(e) => setTo(e.target.value)} list="bus-to"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-amber-400" placeholder="Arrival city" />
              <datalist id="bus-to">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-amber-200 font-bold uppercase">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-amber-400" />
            </div>
            <button type="submit" className="rounded-xl text-sm font-bold py-3 mt-2 text-white"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              Search Buses
            </button>
          </div>
        </form>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">
        {/* Filters */}
        <aside className="w-52 shrink-0 hidden md:block space-y-4">
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Bus Type</p>
            <label className="flex items-center gap-2 mb-2 cursor-pointer">
              <input type="radio" name="type" value="any" checked={filterType === 'any'} onChange={() => setFilterType('any')} className="accent-amber-600" />
              <span className="text-sm text-slate-700">All Types</span>
            </label>
            {busTypes.map((t) => (
              <label key={t} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="type" value={t} checked={filterType === t} onChange={() => setFilterType(t)} className="accent-amber-600" />
                <span className="text-sm text-slate-700">{t}</span>
              </label>
            ))}
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Max Price</p>
            <p className="text-lg font-black text-amber-700 mb-2">₹{maxPrice.toLocaleString('en-IN')}</p>
            <input type="range" min={100} max={results.length ? Math.max(...results.map((r) => r.price)) : 5000} step={50} value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-amber-600" />
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Sort By</p>
            {[['price','Lowest Price'],['duration','Shortest'],['rating','Best Rated']].map(([v,l]) => (
              <label key={v} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="sort" value={v} checked={sortBy === v} onChange={() => setSortBy(v)} className="accent-amber-600" />
                <span className="text-sm text-slate-700">{l}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {!loading && results.length > 0 && (
            <div className="mb-4">
              <RouteMap from={searchParams.get('from')} to={searchParams.get('to')} type="bus" count={filtered.length} />
              <div className="flex justify-end mt-2"><ShareButton title={`Buses ${searchParams.get('from')} → ${searchParams.get('to')} — PriceWise`}/></div>
            </div>
          )}
          {!loading && results.length > 0 && <PriceInsights results={results} label="bus" />}
          {loading && <div className="space-y-4">{[...Array(4)].map((_, i) => <SkeletonBus key={i} />)}</div>}
          {!loading && error && (
            <div className="card-premium p-8 text-center">
              <div className="text-4xl mb-3">🚌</div>
              <p className="font-bold text-slate-800 mb-1">No buses found</p>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="card-premium p-8 text-center">
              <div className="text-5xl mb-3">🚌</div>
              <p className="font-bold text-slate-700">Search for buses above</p>
              <p className="text-sm text-slate-400 mt-1">Enter departure city, destination and date</p>
            </div>
          )}
          <AnimatePresence>
            <div className="space-y-4">
              {filtered.map((bus, i) => (
                <motion.div key={bus.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}>
                  <BusCard bus={bus}
                    isCheapest={i === 0 && sortBy === 'price'}
                    isFastest={bus.durationMinutes === Math.min(...filtered.map(b=>b.durationMinutes))}
                    onDetails={setDetailItem}
                    isCompared={compareItems.some(c => c.id === bus.id)}
                    onCompare={() => handleCompare(bus.id, bus)}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </div>

    {detailItem && (
      <DetailDrawer item={detailItem} type="bus" onClose={() => setDetailItem(null)} />
    )}
    <CompareDrawer
      items={compareItems}
      type="bus"
      onRemove={(id) => setCompareItems(prev => prev.filter(i => i.id !== id))}
      onClear={() => setCompareItems([])}
    />
    </>
  );
}
