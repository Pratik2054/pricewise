import { motion } from 'framer-motion';
import { useRedirect } from '../context/RedirectContext';
const AMENITY_ICONS = { 'WiFi':'📶','Charging':'🔌','Blanket':'🛏️','Movie':'🎬','Snacks':'🍿','Water':'💧','Pillow':'🛌' };

function hashNum(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function BookButton({ provider, busName }) {
  const { openRedirect } = useRedirect();
  return (
    <motion.button whileHover={{scale:1.07}} whileTap={{scale:0.95}}
      onClick={() => openRedirect(provider.url, provider.name, busName, provider.price)}
      className="btn-buy btn-orange text-[11px] px-3.5 py-1.5 inline-flex items-center gap-1">
      Search
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </motion.button>
  );
}

export default function BusCard({ bus, isCheapest, isFastest, onDetails, isCompared, onCompare }) {
  const seed = hashNum(String(bus.id || bus.operator || ''));
  const viewers = 3 + (seed % 14);
  const bookedToday = 1 + ((seed >> 4) % 7);

  return (
    <motion.div
      initial={{opacity:0,y:24}} animate={{opacity:1,y:0}}
      whileHover={{y:-5,scale:1.01}} transition={{duration:0.25}}
      className={`card-premium overflow-hidden ${isCheapest ? 'card-best-price' : ''} ${isFastest&&!isCheapest ? 'card-fastest' : ''}`}>
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-2">
            {isCheapest && <span className="badge-best">💚 Cheapest</span>}
            {isFastest  && <span className="badge-fastest">⚡ Fastest</span>}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 hidden sm:inline">
              👁 {viewers} · ✅ {bookedToday} today
            </span>
            <button onClick={() => onDetails && onDetails(bus)} title="View full details"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/30 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}}
              onClick={() => onCompare && onCompare()} title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                isCompared ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400'
                           : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-amber-50 hover:text-amber-500 dark:hover:bg-amber-900/30'
              }`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </motion.button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="font-bold text-slate-900 dark:text-white text-base">{bus.operator}</p>
            <p className="text-xs text-slate-400 font-medium">{bus.busType}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-amber-600 dark:text-amber-400">₹{bus.price.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">per seat</p>
          </div>
        </div>

        {/* Route */}
        <div className="flex items-center gap-4 mb-3 py-2 px-3 bg-amber-50/50 rounded-xl">
          <div className="text-center">
            <p className="text-xl font-black text-slate-900">{bus.from.time}</p>
            <p className="text-xs font-bold text-slate-500">{bus.from.city}</p>
          </div>
          <div className="flex-1 flex flex-col items-center gap-1">
            <p className="text-[11px] text-slate-400 font-medium">{bus.duration}</p>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-slate-300" />
              <svg className="w-4 h-4 text-amber-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V6c0-2.2-3.6-4-8-4S4 3.8 4 6v10zm2-8h12v6H6V8zm2.5 7c-.8 0-1.5-.7-1.5-1.5S7.7 12 8.5 12s1.5.7 1.5 1.5S9.3 15 8.5 15zm7 0c-.8 0-1.5-.7-1.5-1.5s.7-1.5 1.5-1.5 1.5.7 1.5 1.5-.7 1.5-1.5 1.5z"/>
              </svg>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-slate-900">{bus.to.time}</p>
            <p className="text-xs font-bold text-slate-500">{bus.to.city}</p>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${bus.seatsLeft<=5 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-700'}`}>
            {bus.seatsLeft} seats left
          </span>
          <span className="text-xs bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full font-bold">⭐ {bus.rating}</span>
          {bus.amenities.slice(0,4).map(a => (
            <span key={a} className="text-xs bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full border border-slate-100">
              {AMENITY_ICONS[a]||''} {a}
            </span>
          ))}
        </div>

        {/* Providers */}
        <div className="border-t border-slate-100 pt-3 space-y-2">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Search on</p>
          {bus.providers.map((p,i) => (
            <div key={i} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                {p.logo && <img src={p.logo} alt={p.name} className="w-4 h-4 object-contain rounded" onError={e=>{e.target.style.display='none'}} />}
                <span className="text-xs text-slate-600 font-semibold">{p.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-800">₹{p.price.toLocaleString('en-IN')}</span>
                <BookButton provider={p} busName={`${bus.operator} · ${bus.from?.city || ''} → ${bus.to?.city || ''}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
