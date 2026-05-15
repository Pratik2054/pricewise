import { motion } from 'framer-motion';
import { useRedirect } from '../context/RedirectContext';
import WishlistButton from './WishlistButton';

function hashNum(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function BookButton({ provider, flightName }) {
  const { openRedirect } = useRedirect();
  return (
    <motion.button whileHover={{scale:1.07}} whileTap={{scale:0.95}}
      onClick={() => openRedirect(provider.url, provider.name, flightName, provider.price)}
      className="btn-buy text-[11px] px-3.5 py-1.5 inline-flex items-center gap-1">
      {provider.linkType === 'search' ? 'Search' : 'Book'}
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </motion.button>
  );
}

export default function FlightCard({ flight, isCheapest, isFastest, onDetails, isCompared, onCompare }) {
  const seed = hashNum(String(flight.id || flight.flightNumber || ''));
  const viewers = 3 + (seed % 17);
  const bookedToday = 1 + ((seed >> 4) % 9);

  return (
    <motion.div
      initial={{opacity:0, y:24}} animate={{opacity:1, y:0}}
      whileHover={{y:-5, scale:1.01}}
      transition={{duration:0.25}}
      className={`card-premium overflow-hidden ${isCheapest ? 'card-best-price' : ''} ${isFastest && !isCheapest ? 'card-fastest' : ''}`}>

      <div className="p-5">
        {/* Badges + actions */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex gap-2">
            {isCheapest && <span className="badge-best">💚 Cheapest</span>}
            {isFastest  && <span className="badge-fastest">⚡ Fastest</span>}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 dark:text-slate-500 hidden sm:inline">
              👁 {viewers} · ✅ {bookedToday} today
            </span>
            <button onClick={() => onDetails && onDetails(flight)} title="View full details"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}}
              onClick={() => onCompare && onCompare()} title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                isCompared ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400'
                           : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-indigo-50 hover:text-indigo-500 dark:hover:bg-indigo-900/30'
              }`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </motion.button>
            <WishlistButton type="flight" item={flight} />
          </div>
        </div>

        {/* Airline + price */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {flight.airlineLogo
              ? <img src={flight.airlineLogo} alt={flight.airline}
                  className="w-10 h-10 object-contain rounded-xl border border-slate-100 bg-white p-1 shadow-sm"
                  onError={e=>{e.target.style.display='none'}} />
              : <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-black text-xs shadow-sm">
                  {(flight.airlineCode||flight.airline).slice(0,2)}
                </div>
            }
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{flight.airline}</p>
              <p className="text-xs text-slate-400 font-medium">{flight.flightNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-indigo-700 dark:text-indigo-400">₹{flight.price.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">per person</p>
          </div>
        </div>

        {/* Route timeline */}
        <div className="flex items-center gap-4 mb-4 py-2 px-3 bg-slate-50 rounded-xl">
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900">{flight.from.time}</p>
            <p className="text-xs font-bold text-slate-500">{flight.from.code || flight.from.city}</p>
          </div>
          <div className="flex-1 flex flex-col items-center gap-1">
            <p className="text-[11px] text-slate-400 font-medium">{flight.duration}</p>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-slate-300" />
              <svg className="w-4 h-4 text-indigo-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>
              </svg>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${flight.stops===0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop`}
            </span>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-slate-900">{flight.to.time}</p>
            <p className="text-xs font-bold text-slate-500">{flight.to.code || flight.to.city}</p>
          </div>
        </div>

        {/* Providers */}
        <div className="border-t border-slate-100 pt-3 space-y-2">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Compare & Book on</p>
          {flight.providers.slice(0,3).map((p,i) => (
            <div key={i} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                {p.logo && <img src={p.logo} alt={p.name} className="w-4 h-4 object-contain rounded" onError={e=>{e.target.style.display='none'}} />}
                <span className="text-xs text-slate-600 font-semibold">{p.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-800">₹{p.price.toLocaleString('en-IN')}</span>
                <BookButton provider={p} flightName={`${flight.from?.city || ''} → ${flight.to?.city || ''}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
