import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchTrains } from '../services/api';
import TrainCard from '../components/TrainCard';
import PriceInsights from '../components/PriceInsights';
import RouteMap from '../components/RouteMap';
import DetailDrawer from '../components/DetailDrawer';
import CompareDrawer from '../components/CompareDrawer';
import { useHistory } from '../context/HistoryContext';
import { useAi } from '../context/AiContext';
import ShareButton from '../components/ShareButton';

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Nagpur', 'Bhopal', 'Patna', 'Varanasi', 'Amritsar'];
const CLASSES = [
  { value: 'SL', label: 'Sleeper (SL)' }, { value: '3A', label: 'AC 3-Tier (3A)' },
  { value: '2A', label: 'AC 2-Tier (2A)' }, { value: '1A', label: 'AC First (1A)' },
  { value: 'CC', label: 'Chair Car (CC)' }, { value: '2S', label: 'Second Sitting (2S)' },
];
const TRAIN_TYPES = ['Rajdhani', 'Shatabdi', 'Vande Bharat', 'Duronto', 'Humsafar', 'Tejas', 'SF Express', 'Mail'];

function SkeletonTrain() {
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
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-16 h-5 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse" />
          <div className="space-y-1.5">
            <div className="w-32 h-3.5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
            <div className="w-16 h-2.5 bg-slate-100 dark:bg-slate-600 rounded animate-pulse" />
          </div>
        </div>
        <div className="w-20 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
      </div>
      <div className="h-14 bg-sky-50 dark:bg-sky-900/20 rounded-xl animate-pulse mb-3" />
      <div className="flex gap-1.5 mb-3">
        {[0,1,2,3,4].map(i => <div key={i} className="w-12 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />)}
      </div>
      <div className="border-t border-slate-100 dark:border-slate-700 pt-3 space-y-2">
        {[0,1].map(i => (
          <div key={i} className="flex justify-between items-center">
            <div className="w-20 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
            <div className="flex gap-2">
              <div className="w-16 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
              <div className="w-16 h-7 bg-sky-100 dark:bg-sky-900/30 rounded-lg animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TrainResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [from, setFrom]       = useState(searchParams.get('from') || '');
  const [to, setTo]           = useState(searchParams.get('to') || '');
  const [date, setDate]       = useState(searchParams.get('date') || '');
  const [travelClass, setClass] = useState(searchParams.get('class') || 'SL');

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

  const doSearch = useCallback(async (f, t, d, c) => {
    if (!f || !t || !d) return;
    setLoading(true); setError('');
    try {
      const data = await searchTrains({ from: f, to: t, date: d, class: c });
      setResults(data.results || []);
      if (data.results?.length) {
        setMaxPrice(Math.max(...data.results.map((r) => r.price)) + 500);
        setAiContext({ type: 'train', results: data.results });
      }
      const key = `${f}-${t}-${d}-${c}`;
      if (key !== savedKey.current) { savedKey.current = key; addEntry('train', { from: f, to: t, date: d, class: c }); }
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
    } finally { setLoading(false); }
  }, [addEntry]);

  useEffect(() => {
    doSearch(searchParams.get('from'), searchParams.get('to'), searchParams.get('date'), searchParams.get('class') || 'SL');
  }, [searchParams, doSearch]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&class=${travelClass}`);
  }

  const filtered = results
    .filter((t) => filterType === 'any' || t.trainType === filterType)
    .filter((t) => t.price <= maxPrice)
    .sort((a, b) => sortBy === 'price' ? a.price - b.price : a.durationMinutes - b.durationMinutes);

  return (
    <>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Search bar */}
      <div style={{ background: 'linear-gradient(135deg, #0c4a6e 0%, #075985 100%)' }} className="py-6 px-4">
        <form onSubmit={handleSearch} className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-sky-200 font-bold uppercase">From</label>
              <input value={from} onChange={(e) => setFrom(e.target.value)} list="train-from"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-sky-400" placeholder="Departure city" />
              <datalist id="train-from">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-sky-200 font-bold uppercase">To</label>
              <input value={to} onChange={(e) => setTo(e.target.value)} list="train-to"
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-sky-400" placeholder="Arrival city" />
              <datalist id="train-to">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-sky-200 font-bold uppercase">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-sky-400" />
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-sky-200 font-bold uppercase">Class</label>
              <select value={travelClass} onChange={(e) => setClass(e.target.value)}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-sky-400">
                {CLASSES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <button type="submit" className="rounded-xl text-sm font-bold py-3 mt-2 text-white"
              style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)' }}>
              Search Trains
            </button>
          </div>
        </form>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">
        {/* Filters */}
        <aside className="w-52 shrink-0 hidden md:block space-y-4">
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Train Type</p>
            <label className="flex items-center gap-2 mb-2 cursor-pointer">
              <input type="radio" name="type" value="any" checked={filterType === 'any'} onChange={() => setFilterType('any')} className="accent-sky-600" />
              <span className="text-sm text-slate-700">All Trains</span>
            </label>
            {TRAIN_TYPES.map((t) => (
              <label key={t} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="type" value={t} checked={filterType === t} onChange={() => setFilterType(t)} className="accent-sky-600" />
                <span className="text-sm text-slate-700">{t}</span>
              </label>
            ))}
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Max Price</p>
            <p className="text-lg font-black text-sky-700 mb-2">₹{maxPrice.toLocaleString('en-IN')}</p>
            <input type="range" min={100} max={results.length ? Math.max(...results.map((r) => r.price)) + 500 : 5000} step={50} value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-sky-600" />
          </div>
          <div className="card-premium p-4">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Sort By</p>
            {[['price','Lowest Price'],['duration','Shortest Journey']].map(([v,l]) => (
              <label key={v} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="sort" value={v} checked={sortBy === v} onChange={() => setSortBy(v)} className="accent-sky-600" />
                <span className="text-sm text-slate-700">{l}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {!loading && results.length > 0 && (
            <div className="mb-4">
              <RouteMap from={searchParams.get('from')} to={searchParams.get('to')} type="train" count={filtered.length} />
              <div className="flex justify-end mt-2"><ShareButton title={`Trains ${searchParams.get('from')} → ${searchParams.get('to')} — PriceWise`}/></div>
            </div>
          )}
          {!loading && results.length > 0 && <PriceInsights results={results} label="train" />}
          {loading && <div className="space-y-4">{[...Array(4)].map((_, i) => <SkeletonTrain key={i} />)}</div>}
          {!loading && error && (
            <div className="card-premium p-8 text-center">
              <div className="text-4xl mb-3">🚆</div>
              <p className="font-bold text-slate-800 mb-1">No trains found</p>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="card-premium p-8 text-center">
              <div className="text-5xl mb-3">🚆</div>
              <p className="font-bold text-slate-700">Search for trains above</p>
              <p className="text-sm text-slate-400 mt-1">Enter source, destination, date and travel class</p>
            </div>
          )}
          <AnimatePresence>
            <div className="space-y-4">
              {filtered.map((train, i) => (
                <motion.div key={train.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}>
                  <TrainCard train={train}
                    isCheapest={i === 0 && sortBy === 'price'}
                    isFastest={train.durationMinutes === Math.min(...filtered.map(t=>t.durationMinutes))}
                    onDetails={setDetailItem}
                    isCompared={compareItems.some(c => c.id === train.id)}
                    onCompare={() => handleCompare(train.id, train)}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </div>

    {detailItem && (
      <DetailDrawer item={detailItem} type="train" onClose={() => setDetailItem(null)} />
    )}
    <CompareDrawer
      items={compareItems}
      type="train"
      onRemove={(id) => setCompareItems(prev => prev.filter(i => i.id !== id))}
      onClear={() => setCompareItems([])}
    />
    </>
  );
}
