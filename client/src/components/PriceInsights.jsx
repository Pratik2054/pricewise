import { useMemo } from 'react';
import { motion } from 'framer-motion';

function WhyTooltip({ text }) {
  return (
    <div className="relative group inline-flex items-center">
      <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-slate-600 text-slate-500 dark:text-slate-300 text-[10px] font-black flex items-center justify-center cursor-help">?</span>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 w-52 bg-slate-900 dark:bg-slate-700 text-white text-xs rounded-xl p-3 shadow-2xl leading-relaxed pointer-events-none">
        {text}
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 dark:bg-slate-700 rotate-45 -mt-1" />
      </div>
    </div>
  );
}

export { WhyTooltip };

export default function PriceInsights({ results, label = 'price' }) {
  const stats = useMemo(() => {
    if (!results?.length) return null;
    const prices = results.map(r => r.price).filter(Boolean);
    if (!prices.length) return null;
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const avg = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    const spread = max - min;
    const cheapestPct = spread > 0 ? Math.round(((avg - min) / spread) * 100) : 50;
    return { min, max, avg, cheapestPct };
  }, [results]);

  if (!stats) return null;

  const { min, max, avg, cheapestPct } = stats;
  const isGreatDeal = min < avg * 0.85;
  const isFairDeal  = min >= avg * 0.85 && min < avg * 1.0;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
      className="card-premium p-4 mb-4 dark:bg-slate-800 dark:border-slate-700">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Price Insights</span>
          <WhyTooltip text={`Based on ${results.length} results. Average is ₹${avg.toLocaleString('en-IN')}. Lowest is ₹${min.toLocaleString('en-IN')}.`} />
        </div>
        {isGreatDeal && (
          <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
            🎯 Great time to book!
          </span>
        )}
        {isFairDeal && (
          <span className="text-[11px] font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 border border-amber-100 dark:border-amber-800 px-2.5 py-0.5 rounded-full">
            📊 Fair prices
          </span>
        )}
      </div>

      {/* Price range bar */}
      <div className="relative h-2 bg-slate-100 dark:bg-slate-700 rounded-full mb-2">
        <div
          className="absolute h-full bg-gradient-to-r from-emerald-400 to-amber-400 rounded-full"
          style={{ left: 0, width: `${cheapestPct}%` }}
        />
        <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white dark:bg-slate-200 border-2 border-emerald-500 rounded-full shadow-sm"
          style={{ left: `calc(${cheapestPct}% - 6px)` }} />
      </div>

      <div className="flex justify-between text-xs mt-1">
        <div>
          <span className="text-emerald-600 dark:text-emerald-400 font-black">₹{min.toLocaleString('en-IN')}</span>
          <span className="text-slate-400 ml-1">Lowest</span>
        </div>
        <div className="text-center">
          <span className="text-slate-500 dark:text-slate-400 font-semibold">Avg ₹{avg.toLocaleString('en-IN')}</span>
        </div>
        <div className="text-right">
          <span className="text-slate-400 mr-1">Highest</span>
          <span className="text-red-500 font-black">₹{max.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </motion.div>
  );
}
