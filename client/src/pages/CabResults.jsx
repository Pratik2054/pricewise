import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchCabs } from '../services/api';
import CabCard from '../components/CabCard';
import ShareButton from '../components/ShareButton';
import { useAi } from '../context/AiContext';

const CITIES = ['Mumbai','Pune','Delhi','Bangalore','Hyderabad','Chennai','Kolkata','Goa','Ahmedabad','Jaipur','Agra','Mysore','Coimbatore','Chandigarh'];

function Skeleton() {
  return (
    <div className="card-premium p-4 dark:bg-slate-800 dark:border-slate-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse"/>
          <div className="space-y-1.5">
            <div className="flex gap-2"><div className="w-12 h-5 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"/><div className="w-16 h-5 bg-slate-100 dark:bg-slate-600 rounded animate-pulse"/></div>
            <div className="w-32 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse"/>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-16 h-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"/>
          <div className="w-14 h-8 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg animate-pulse"/>
        </div>
      </div>
    </div>
  );
}

export default function CabResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo]     = useState(searchParams.get('to') || '');

  const [results, setResults]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [filterType, setFilterType]   = useState('any');
  const [compareItems, setCompareItems] = useState([]);
  const { setAiContext } = useAi();

  function handleCompare(id, data) {
    setCompareItems(prev =>
      prev.find(i => i.id === id) ? prev.filter(i => i.id !== id)
        : prev.length < 3 ? [...prev, { id, data }] : prev
    );
  }

  const doSearch = useCallback(async (f, t) => {
    if (!f || !t) return;
    setLoading(true); setError('');
    try {
      const data = await searchCabs({ from: f, to: t });
      setResults(data.results || []);
      if (data.results?.length) setAiContext({ type: 'cab', results: data.results });
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
    } finally { setLoading(false); }
  }, [setAiContext]);

  useEffect(() => {
    doSearch(searchParams.get('from'), searchParams.get('to'));
  }, [searchParams, doSearch]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/cabs?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
  }

  const CAB_TYPES = [...new Set(results.map(r => r.cabType))];
  const filtered = results.filter(r => filterType === 'any' || r.cabType === filterType);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Search bar */}
      <div style={{ background: 'linear-gradient(135deg,#1e1b4b 0%,#312e81 100%)' }} className="py-6 px-4">
        <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-indigo-200 font-bold uppercase">From</label>
              <input value={from} onChange={e=>setFrom(e.target.value)} list="cab-from" required
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-indigo-400" placeholder="Pickup city"/>
              <datalist id="cab-from">{CITIES.map(c=><option key={c} value={c}/>)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-indigo-200 font-bold uppercase">To</label>
              <input value={to} onChange={e=>setTo(e.target.value)} list="cab-to" required
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-indigo-400" placeholder="Drop city"/>
              <datalist id="cab-to">{CITIES.map(c=><option key={c} value={c}/>)}</datalist>
            </div>
            <button type="submit" className="rounded-xl text-sm font-bold py-3 mt-2 text-white"
              style={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
              Compare Cabs
            </button>
          </div>
        </form>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Filter chips */}
        {results.length > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              <button onClick={()=>setFilterType('any')} className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${filterType==='any'?'bg-indigo-600 text-white border-indigo-600':'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-400'}`}>All</button>
              {CAB_TYPES.map(t=>(
                <button key={t} onClick={()=>setFilterType(t)} className={`text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${filterType===t?'bg-indigo-600 text-white border-indigo-600':'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-indigo-400'}`}>{t}</button>
              ))}
            </div>
            <ShareButton title={`Cabs ${searchParams.get('from')} → ${searchParams.get('to')} — PriceWise`}/>
          </div>
        )}

        {loading && <div className="space-y-3">{[...Array(6)].map((_,i)=><Skeleton key={i}/>)}</div>}
        {!loading && error && (
          <div className="card-premium p-8 text-center dark:bg-slate-800">
            <div className="text-4xl mb-3">🚗</div>
            <p className="font-bold text-slate-800 dark:text-white mb-1">No cabs found</p>
            <p className="text-sm text-slate-500">{error}</p>
          </div>
        )}
        {!loading && !error && results.length === 0 && (
          <div className="card-premium p-8 text-center dark:bg-slate-800">
            <div className="text-5xl mb-3">🚗</div>
            <p className="font-bold text-slate-700 dark:text-white">Compare cab fares above</p>
            <p className="text-sm text-slate-400 mt-1">Enter pickup and drop cities</p>
          </div>
        )}

        <AnimatePresence>
          <div className="space-y-3">
            {filtered.map((cab, i) => (
              <motion.div key={cab.id} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.04}}>
                <CabCard cab={cab}
                  isCheapest={i===0}
                  isCompared={compareItems.some(c=>c.id===cab.id)}
                  onCompare={()=>handleCompare(cab.id,cab)}
                />
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      </div>
    </div>
  );
}
