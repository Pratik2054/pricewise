import { motion } from 'framer-motion';
import { useRedirect } from '../context/RedirectContext';
import WishlistButton from './WishlistButton';

function hashNum(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const CLASS_COLORS = {
  'SL':'bg-blue-50 text-blue-700','2S':'bg-slate-50 text-slate-600',
  '3A':'bg-indigo-50 text-indigo-700','2A':'bg-violet-50 text-violet-700',
  '1A':'bg-amber-50 text-amber-700','CC':'bg-emerald-50 text-emerald-700','EC':'bg-rose-50 text-rose-700',
};
const TYPE_COLORS = {
  'Rajdhani':'bg-red-600','Shatabdi':'bg-blue-600','Vande Bharat':'bg-orange-500',
  'Duronto':'bg-purple-600','Tejas':'bg-teal-600','Humsafar':'bg-indigo-600',
  'Jan Shatabdi':'bg-sky-600','GaribRath':'bg-slate-600','default':'bg-slate-500',
};

function BookButton({ provider, trainName }) {
  const { openRedirect } = useRedirect();
  return (
    <motion.button whileHover={{scale:1.07}} whileTap={{scale:0.95}}
      onClick={() => openRedirect(provider.url, provider.name, trainName, provider.price)}
      className="btn-buy btn-sky text-[11px] px-3.5 py-1.5 inline-flex items-center gap-1">
      Search
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </motion.button>
  );
}

export default function TrainCard({ train, isCheapest, isFastest, onDetails, isCompared, onCompare }) {
  const classes = Object.values(train.classes || {});
  const typeColor = TYPE_COLORS[train.trainType] || TYPE_COLORS.default;
  const seed = hashNum(String(train.id || train.trainNumber || ''));
  const viewers = 4 + (seed % 20);
  const bookedToday = 2 + ((seed >> 4) % 12);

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
            <button onClick={() => onDetails && onDetails(train)} title="View full details"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-900/30 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}}
              onClick={() => onCompare && onCompare()} title={isCompared ? 'Remove from compare' : 'Add to compare'}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors ${
                isCompared ? 'bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400'
                           : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-sky-50 hover:text-sky-500 dark:hover:bg-sky-900/30'
              }`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </motion.button>
            <WishlistButton type="train" item={train} />
          </div>
        </div>

        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <span className={`text-[10px] font-black text-white px-2.5 py-1 rounded-full ${typeColor}`}>{train.trainType}</span>
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{train.trainName}</p>
              <p className="text-xs text-slate-400">#{train.trainNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-black text-sky-700 dark:text-sky-400">₹{train.price.toLocaleString('en-IN')}</p>
            <p className="text-xs text-slate-400">onwards</p>
          </div>
        </div>

        {/* Route */}
        <div className="flex items-center gap-4 mb-3 py-2 px-3 bg-sky-50/50 rounded-xl">
          <div className="text-center">
            <p className="text-xl font-black text-slate-900">{train.from.time}</p>
            <p className="text-xs font-bold text-sky-600">{train.from.code}</p>
            <p className="text-[10px] text-slate-400">{train.from.city}</p>
          </div>
          <div className="flex-1 flex flex-col items-center gap-1">
            <p className="text-[11px] text-slate-400 font-medium">{train.duration}</p>
            <div className="w-full flex items-center gap-1">
              <div className="flex-1 h-px bg-slate-300" />
              <svg className="w-4 h-4 text-sky-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2H18v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
              </svg>
              <div className="flex-1 h-px bg-slate-300" />
            </div>
          </div>
          <div className="text-center">
            <p className="text-xl font-black text-slate-900">{train.to.time}</p>
            <p className="text-xs font-bold text-sky-600">{train.to.code}</p>
            <p className="text-[10px] text-slate-400">{train.to.city}</p>
          </div>
        </div>

        {/* Class prices */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {classes.map(cls => (
            <div key={cls.code} className={`text-center px-3 py-1.5 rounded-xl ${CLASS_COLORS[cls.code]||'bg-slate-50 text-slate-600'}`}>
              <p className="text-[10px] font-black">{cls.code}</p>
              <p className="text-xs font-black">₹{cls.price.toLocaleString('en-IN')}</p>
              <p className="text-[9px] opacity-70">{cls.available} seats</p>
            </div>
          ))}
        </div>

        {/* Providers */}
        <div className="border-t border-slate-100 pt-3 space-y-2">
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold mb-2">Search on</p>
          {train.providers.map((p,i) => (
            <div key={i} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-2">
                {p.logo && <img src={p.logo} alt={p.name} className="w-4 h-4 object-contain rounded" onError={e=>{e.target.style.display='none'}} />}
                <span className="text-xs text-slate-600 font-semibold">{p.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-black text-slate-800">₹{p.price.toLocaleString('en-IN')}</span>
                <BookButton provider={p} trainName={`${train.trainName} · ${train.from?.city || ''} → ${train.to?.city || ''}`} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-start gap-2 bg-sky-50 border border-sky-100 rounded-lg p-2.5">
          <svg className="w-3.5 h-3.5 text-sky-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-[10px] text-sky-700 leading-relaxed">
            IRCTC has no public booking API. <strong>ixigo</strong> and <strong>ConfirmTkt</strong> open the same trains with your route pre-filled.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
