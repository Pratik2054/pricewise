import { motion } from 'framer-motion';

function Stars({ n }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-3 h-3 ${i <= n ? 'text-amber-400' : 'text-slate-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function HotelCard({ hotel, isCheapest, onDetails, isCompared, onCompare }) {
  const wishKey = `hotel-${hotel.id}`;

  return (
    <div className={`card-premium p-5 dark:bg-slate-800 dark:border-slate-700 ${isCheapest ? 'card-best-price' : ''}`}>
      {/* Top row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isCheapest && <span className="badge-best text-[9px]">Best Value</span>}
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
            {hotel.type}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {hotel.freeCancellation && (
            <span className="text-[10px] font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">Free Cancel</span>
          )}
          {hotel.breakfastIncluded && (
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">Breakfast</span>
          )}
          <button onClick={() => onDetails?.(hotel)} className="w-7 h-7 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-700 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 text-slate-500 hover:text-indigo-600 transition-all" title="Details">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
          <button onClick={onCompare} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${isCompared ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-indigo-100 hover:text-indigo-600'}`} title="Compare">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </button>
        </div>
      </div>

      {/* Hotel info */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-black text-slate-800 dark:text-white text-base">{hotel.name}</h3>
          </div>
          <Stars n={hotel.stars} />
          <p className="text-xs text-slate-400 mt-1">{hotel.location}</p>
        </div>
        <div className="text-right">
          {hotel.originalPricePerNight && (
            <p className="text-xs text-slate-400 line-through">₹{hotel.originalPricePerNight.toLocaleString('en-IN')}</p>
          )}
          <p className="text-2xl font-black text-slate-800 dark:text-white">
            ₹{hotel.pricePerNight.toLocaleString('en-IN')}
          </p>
          <p className="text-[10px] text-slate-400">per night</p>
          {hotel.nights > 1 && (
            <p className="text-xs font-bold text-indigo-600 mt-0.5">₹{hotel.totalPrice.toLocaleString('en-IN')} total ({hotel.nights}N)</p>
          )}
        </div>
      </div>

      {/* Rating */}
      <div className="flex items-center gap-3 mb-3 py-2 px-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
        <div className="flex items-center gap-1.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm text-white" style={{ background: 'linear-gradient(135deg,#10b981,#059669)' }}>
            {hotel.rating}
          </div>
          <div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">{hotel.rating >= 4.5 ? 'Excellent' : hotel.rating >= 4 ? 'Very Good' : hotel.rating >= 3.5 ? 'Good' : 'Fair'}</p>
            <p className="text-[10px] text-slate-400">{hotel.reviewCount.toLocaleString()} reviews</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-1 flex-1">
          {hotel.amenities.slice(0,4).map(a => (
            <span key={a} className="text-[10px] px-1.5 py-0.5 bg-white dark:bg-slate-700 rounded text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-600">{a}</span>
          ))}
          {hotel.amenities.length > 4 && <span className="text-[10px] text-slate-400">+{hotel.amenities.length-4}</span>}
        </div>
      </div>

      {/* Providers */}
      <div className="border-t border-slate-100 dark:border-slate-700 pt-3 space-y-2">
        {hotel.providers.slice(0, 3).map((p, i) => (
          <div key={p.name} className={`flex justify-between items-center px-2 py-1 rounded-lg ${i === 0 ? 'price-row-best' : 'price-row'}`}>
            <div className="flex items-center gap-1.5">
              {i === 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{p.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-slate-800 dark:text-white">₹{p.pricePerNight.toLocaleString('en-IN')}/night</span>
              <a href={p.url} target="_blank" rel="noopener noreferrer"
                className="btn-buy text-[10px] py-1 px-2.5" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                Book
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
