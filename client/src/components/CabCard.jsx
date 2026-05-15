const PROVIDER_COLORS = {
  Ola:    { bg: 'bg-green-50 dark:bg-green-900/20', text: 'text-green-700 dark:text-green-400', dot: '#16a34a' },
  Uber:   { bg: 'bg-slate-900 dark:bg-slate-700',   text: 'text-white',                         dot: '#000' },
  Rapido: { bg: 'bg-yellow-50 dark:bg-yellow-900/20', text: 'text-yellow-700 dark:text-yellow-400', dot: '#ca8a04' },
  Meru:   { bg: 'bg-blue-50 dark:bg-blue-900/20',   text: 'text-blue-700 dark:text-blue-400',   dot: '#1d4ed8' },
};

const CAB_ICONS = {
  Bike: '🏍️', Auto: '🛺', Mini: '🚗', Sedan: '🚙', 'Prime SUV': '🚐', Luxury: '🚘',
};

export default function CabCard({ cab, isCheapest, isCompared, onCompare }) {
  const wishKey = `cab-${cab.id}`;
  const pc = PROVIDER_COLORS[cab.provider] || PROVIDER_COLORS.Ola;

  return (
    <div className={`card-premium p-4 dark:bg-slate-800 dark:border-slate-700 ${isCheapest ? 'card-best-price' : ''}`}>
      <div className="flex items-center justify-between">
        {/* Left: provider + cab type */}
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${pc.bg}`}>
            {CAB_ICONS[cab.cabType] || '🚗'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${pc.bg} ${pc.text}`}>{cab.provider}</span>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{cab.cabType}</span>
              {isCheapest && <span className="badge-best text-[9px]">Cheapest</span>}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-300">{cab.seats}</span> seats
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {cab.distance} km · {cab.duration}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                ETA <span className="font-bold text-slate-700 dark:text-slate-300">{cab.eta} min</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right: price + actions */}
        <div className="flex items-center gap-2">
          <div className="text-right mr-1">
            {cab.surge && (
              <p className="text-[10px] text-orange-500 font-bold">⚡ {cab.surge}x surge</p>
            )}
            <p className="text-xl font-black text-slate-800 dark:text-white">₹{cab.price.toLocaleString('en-IN')}</p>
            <p className="text-[10px] text-slate-400">₹{cab.pricePerKm}/km</p>
          </div>
          <div className="flex flex-col gap-1">
            <button onClick={onCompare} className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${isCompared ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 hover:bg-indigo-100 hover:text-indigo-600'}`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            </button>
          </div>
          <a href={cab.bookingUrl} target="_blank" rel="noopener noreferrer"
            className="btn-buy text-[11px] py-2 px-3 ml-1">
            Book
          </a>
        </div>
      </div>

      {/* Features */}
      {cab.features?.length > 0 && (
        <div className="flex gap-1.5 mt-3 flex-wrap">
          {cab.features.map(f => (
            <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">{f}</span>
          ))}
        </div>
      )}
    </div>
  );
}
