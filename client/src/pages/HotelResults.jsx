import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { searchHotels } from '../services/api';
import HotelCard from '../components/HotelCard';
import PriceInsights from '../components/PriceInsights';
import DetailDrawer from '../components/DetailDrawer';
import CompareDrawer from '../components/CompareDrawer';
import ShareButton from '../components/ShareButton';
import { useHistory } from '../context/HistoryContext';
import { useAi } from '../context/AiContext';

const CITIES = ['Mumbai','Delhi','Bangalore','Chennai','Kolkata','Hyderabad','Pune','Ahmedabad','Jaipur','Goa','Kochi','Varanasi','Agra','Amritsar','Udaipur'];

function tomorrow(offset = 1) {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return d.toISOString().split('T')[0];
}

function Skeleton() {
  return (
    <div className="card-premium p-5 dark:bg-slate-800 dark:border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-2"><div className="w-16 h-5 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"/><div className="w-20 h-5 bg-slate-100 dark:bg-slate-700 rounded-full animate-pulse"/></div>
        <div className="flex gap-1.5">{[0,1,2].map(i=><div key={i} className="w-7 h-7 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse"/>)}</div>
      </div>
      <div className="flex justify-between mb-3">
        <div className="space-y-1.5"><div className="w-40 h-5 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"/><div className="w-20 h-3 bg-slate-100 dark:bg-slate-600 rounded animate-pulse"/></div>
        <div className="space-y-1"><div className="w-24 h-7 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"/><div className="w-14 h-2.5 bg-slate-100 dark:bg-slate-600 rounded animate-pulse"/></div>
      </div>
      <div className="h-14 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl animate-pulse mb-3"/>
      <div className="border-t border-slate-100 dark:border-slate-700 pt-3 space-y-2">
        {[0,1,2].map(i=><div key={i} className="flex justify-between"><div className="w-20 h-3 bg-slate-100 dark:bg-slate-700 rounded animate-pulse"/><div className="flex gap-2"><div className="w-24 h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"/><div className="w-12 h-7 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg animate-pulse"/></div></div>)}
      </div>
    </div>
  );
}

export default function HotelResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [city, setCity]         = useState(searchParams.get('city') || '');
  const [checkIn, setCheckIn]   = useState(searchParams.get('checkIn') || tomorrow());
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || tomorrow(2));
  const [guests, setGuests]     = useState(parseInt(searchParams.get('guests') || '1'));
  const [rooms, setRooms]       = useState(parseInt(searchParams.get('rooms') || '1'));

  const [results, setResults]         = useState([]);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [filterType, setFilterType]   = useState('any');
  const [sortBy, setSortBy]           = useState('price');
  const [maxPrice, setMaxPrice]       = useState(20000);
  const [detailItem, setDetailItem]   = useState(null);
  const [compareItems, setCompareItems] = useState([]);
  const { addEntry } = useHistory();
  const { setAiContext } = useAi();
  const savedKey = useRef('');

  function handleCompare(id, data) {
    setCompareItems(prev =>
      prev.find(i => i.id === id) ? prev.filter(i => i.id !== id)
        : prev.length < 3 ? [...prev, { id, data }] : prev
    );
  }

  const doSearch = useCallback(async (c, ci, co, g, r) => {
    if (!c || !ci || !co) return;
    setLoading(true); setError('');
    try {
      const data = await searchHotels({ city: c, checkIn: ci, checkOut: co, guests: g, rooms: r });
      setResults(data.results || []);
      if (data.results?.length) {
        setMaxPrice(Math.max(...data.results.map(h => h.pricePerNight)) + 1000);
        setAiContext({ type: 'hotel', results: data.results });
      }
      const key = `${c}-${ci}-${co}-${g}-${r}`;
      if (key !== savedKey.current) { savedKey.current = key; addEntry('hotel', { city: c, checkIn: ci, checkOut: co }); }
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed');
      setResults([]);
    } finally { setLoading(false); }
  }, [addEntry, setAiContext]);

  useEffect(() => {
    doSearch(searchParams.get('city'), searchParams.get('checkIn') || tomorrow(), searchParams.get('checkOut') || tomorrow(2),
      parseInt(searchParams.get('guests') || '1'), parseInt(searchParams.get('rooms') || '1'));
  }, [searchParams, doSearch]);

  function handleSearch(e) {
    e.preventDefault();
    navigate(`/hotels?city=${encodeURIComponent(city)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}&rooms=${rooms}`);
  }

  const HOTEL_TYPES = ['Budget','Standard','Premium','Luxury'];
  const filtered = results
    .filter(h => filterType === 'any' || h.type === filterType)
    .filter(h => h.pricePerNight <= maxPrice)
    .sort((a, b) => sortBy === 'price' ? a.pricePerNight - b.pricePerNight : sortBy === 'rating' ? b.rating - a.rating : b.stars - a.stars);

  return (
    <>
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Search bar */}
      <div style={{ background: 'linear-gradient(135deg,#065f46 0%,#047857 100%)' }} className="py-6 px-4">
        <form onSubmit={handleSearch} className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <div className="relative md:col-span-2">
              <label className="absolute top-1.5 left-3 text-[10px] text-emerald-200 font-bold uppercase">City</label>
              <input value={city} onChange={e => setCity(e.target.value)} list="hotel-cities" required
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/40 text-sm outline-none focus:border-emerald-400" placeholder="Destination city" />
              <datalist id="hotel-cities">{CITIES.map(c => <option key={c} value={c}/>)}</datalist>
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-emerald-200 font-bold uppercase">Check-In</label>
              <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)} min={new Date().toISOString().split('T')[0]}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-emerald-400" />
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-emerald-200 font-bold uppercase">Check-Out</label>
              <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)} min={checkIn}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-emerald-400" />
            </div>
            <div className="relative">
              <label className="absolute top-1.5 left-3 text-[10px] text-emerald-200 font-bold uppercase">Guests</label>
              <select value={guests} onChange={e => setGuests(Number(e.target.value))}
                className="w-full pt-5 pb-2 px-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm outline-none focus:border-emerald-400">
                {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n} Guest{n>1?'s':''}</option>)}
              </select>
            </div>
            <button type="submit" className="rounded-xl text-sm font-bold py-3 mt-2 text-white"
              style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
              Search Hotels
            </button>
          </div>
        </form>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex gap-6">
        {/* Filters */}
        <aside className="w-52 shrink-0 hidden md:block space-y-4">
          <div className="card-premium p-4 dark:bg-slate-800 dark:border-slate-700">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Hotel Type</p>
            <label className="flex items-center gap-2 mb-2 cursor-pointer">
              <input type="radio" name="htype" value="any" checked={filterType==='any'} onChange={()=>setFilterType('any')} className="accent-emerald-600"/>
              <span className="text-sm text-slate-700 dark:text-slate-300">All Types</span>
            </label>
            {HOTEL_TYPES.map(t => (
              <label key={t} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="htype" value={t} checked={filterType===t} onChange={()=>setFilterType(t)} className="accent-emerald-600"/>
                <span className="text-sm text-slate-700 dark:text-slate-300">{t}</span>
              </label>
            ))}
          </div>
          <div className="card-premium p-4 dark:bg-slate-800 dark:border-slate-700">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Max Price/Night</p>
            <p className="text-lg font-black text-emerald-700 mb-2">₹{maxPrice.toLocaleString('en-IN')}</p>
            <input type="range" min={500} max={results.length ? Math.max(...results.map(r=>r.pricePerNight))+1000 : 20000} step={100} value={maxPrice}
              onChange={e=>setMaxPrice(Number(e.target.value))} className="w-full accent-emerald-600"/>
          </div>
          <div className="card-premium p-4 dark:bg-slate-800 dark:border-slate-700">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3">Sort By</p>
            {[['price','Lowest Price'],['rating','Best Rated'],['stars','Star Rating']].map(([v,l]) => (
              <label key={v} className="flex items-center gap-2 mb-2 cursor-pointer">
                <input type="radio" name="hsort" value={v} checked={sortBy===v} onChange={()=>setSortBy(v)} className="accent-emerald-600"/>
                <span className="text-sm text-slate-700 dark:text-slate-300">{l}</span>
              </label>
            ))}
          </div>
        </aside>

        {/* Results */}
        <div className="flex-1">
          {!loading && results.length > 0 && (
            <div className="card-premium p-3 mb-4 dark:bg-slate-800 dark:border-slate-700 flex items-center justify-between">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                🏨 <span className="text-emerald-600 font-black">{filtered.length}</span> hotels in {searchParams.get('city')}
              </p>
              <ShareButton title={`Hotels in ${searchParams.get('city')} — PriceWise`} />
            </div>
          )}
          {!loading && results.length > 0 && <PriceInsights results={results.map(h=>({...h,price:h.pricePerNight}))} label="hotel/night"/>}
          {loading && <div className="space-y-4">{[...Array(4)].map((_,i)=><Skeleton key={i}/>)}</div>}
          {!loading && error && (
            <div className="card-premium p-8 text-center dark:bg-slate-800">
              <div className="text-4xl mb-3">🏨</div>
              <p className="font-bold text-slate-800 dark:text-white mb-1">No hotels found</p>
              <p className="text-sm text-slate-500">{error}</p>
            </div>
          )}
          {!loading && !error && results.length === 0 && (
            <div className="card-premium p-8 text-center dark:bg-slate-800">
              <div className="text-5xl mb-3">🏨</div>
              <p className="font-bold text-slate-700 dark:text-white">Search for hotels above</p>
              <p className="text-sm text-slate-400 mt-1">Enter city, check-in and check-out dates</p>
            </div>
          )}
          <AnimatePresence>
            <div className="space-y-4">
              {filtered.map((hotel, i) => (
                <motion.div key={hotel.id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:i*0.06}}>
                  <HotelCard hotel={hotel}
                    isCheapest={i===0 && sortBy==='price'}
                    onDetails={setDetailItem}
                    isCompared={compareItems.some(c=>c.id===hotel.id)}
                    onCompare={()=>handleCompare(hotel.id,hotel)}
                  />
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </div>
    </div>

    {detailItem && <DetailDrawer item={detailItem} type="hotel" onClose={()=>setDetailItem(null)}/>}
    <CompareDrawer items={compareItems} type="hotel" onRemove={id=>setCompareItems(prev=>prev.filter(i=>i.id!==id))} onClear={()=>setCompareItems([])}/>
    </>
  );
}
