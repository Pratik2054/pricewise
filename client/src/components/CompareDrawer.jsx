import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ATTRS = {
  flight: [
    { label: 'Price',     key: 'price',           fmt: v => `₹${Number(v).toLocaleString('en-IN')}`,       better: 'lower' },
    { label: 'Duration',  key: 'durationMinutes',  fmt: v => `${Math.floor(v/60)}h ${v%60}m`,               better: 'lower' },
    { label: 'Stops',     key: 'stops',            fmt: v => v === 0 ? 'Non-stop' : `${v} stop`,            better: 'lower' },
    { label: 'Departure', key: null,               fmt: (_, d) => d.from?.time || '–' },
    { label: 'Arrival',   key: null,               fmt: (_, d) => d.to?.time   || '–' },
    { label: 'Airline',   key: 'airline',          fmt: v => v },
  ],
  bus: [
    { label: 'Price',     key: 'price',           fmt: v => `₹${Number(v).toLocaleString('en-IN')}`,       better: 'lower' },
    { label: 'Duration',  key: 'durationMinutes',  fmt: v => `${Math.floor(v/60)}h ${v%60}m`,               better: 'lower' },
    { label: 'Rating',    key: 'rating',           fmt: v => `⭐ ${v}`,                                     better: 'higher' },
    { label: 'Seats Left',key: 'seatsLeft',        fmt: v => `${v} seats`,                                  better: 'higher' },
    { label: 'Departure', key: null,               fmt: (_, d) => d.from?.time || '–' },
    { label: 'Arrival',   key: null,               fmt: (_, d) => d.to?.time   || '–' },
    { label: 'Bus Type',  key: 'busType',          fmt: v => v },
  ],
  train: [
    { label: 'Price',       key: 'price',           fmt: v => `₹${Number(v).toLocaleString('en-IN')}`,     better: 'lower' },
    { label: 'Duration',    key: 'durationMinutes',  fmt: v => `${Math.floor(v/60)}h ${v%60}m`,             better: 'lower' },
    { label: 'Departure',   key: null,               fmt: (_, d) => d.from?.time || '–' },
    { label: 'Arrival',     key: null,               fmt: (_, d) => d.to?.time   || '–' },
    { label: 'Train Type',  key: 'trainType',        fmt: v => v },
    { label: 'Train Name',  key: 'trainName',        fmt: v => v },
    { label: 'Classes',     key: null,               fmt: (_, d) => Object.values(d.classes||{}).map(c=>c.code).join(' · ') || '–' },
  ],
};

function getBestIdx(items, key, better) {
  if (!key || !better) return -1;
  const vals = items.map(i => Number(i.data[key]));
  if (vals.every(v => isNaN(v))) return -1;
  const valid = vals.filter(v => !isNaN(v));
  const target = better === 'lower' ? Math.min(...valid) : Math.max(...valid);
  return vals.findIndex(v => v === target);
}

function getChipLabel(type, data) {
  if (type === 'flight') return `${data.airline} · ${data.from?.city} → ${data.to?.city}`;
  if (type === 'bus')    return `${data.operator} · ${data.from?.city}`;
  return data.trainName || 'Train';
}

export default function CompareDrawer({ items, type, onRemove, onClear }) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  const attrs = ATTRS[type] || [];

  return (
    <>
      {/* Full comparison modal */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
            <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)} />

            <motion.div
              className="relative w-full sm:max-w-3xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
              initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            >
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0">
                <div>
                  <p className="font-black text-slate-900 dark:text-white">Side-by-side Comparison</p>
                  <p className="text-xs text-slate-400">{items.length} {type}{items.length !== 1 ? 's' : ''} selected</p>
                </div>
                <button onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="overflow-auto p-5">
                <table className="w-full text-left border-separate border-spacing-0">
                  <thead>
                    <tr>
                      <th className="text-xs text-slate-400 font-black uppercase tracking-wider pb-3 pr-4 w-28 sticky left-0 bg-white dark:bg-slate-900"></th>
                      {items.map((item, ci) => (
                        <th key={item.id} className="pb-3 px-3 text-center align-bottom">
                          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 text-center">
                            <p className="text-xs font-black text-slate-700 dark:text-slate-200 leading-snug truncate max-w-[140px]">
                              {getChipLabel(type, item.data)}
                            </p>
                            <button onClick={() => onRemove(item.id)}
                              className="text-[10px] text-red-400 hover:text-red-500 mt-1.5 font-bold transition-colors">
                              Remove ×
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {attrs.map(({ label, key, fmt, better }) => {
                      const bestIdx = getBestIdx(items, key, better);
                      return (
                        <tr key={label} className="border-t border-slate-100 dark:border-slate-800">
                          <td className="py-3 pr-4 text-xs font-bold text-slate-500 dark:text-slate-400 sticky left-0 bg-white dark:bg-slate-900 whitespace-nowrap">
                            {label}
                          </td>
                          {items.map((item, ci) => (
                            <td key={item.id} className={`py-2 px-3 text-center`}>
                              <span className={`inline-block text-sm font-black px-2 py-1 rounded-lg ${
                                ci === bestIdx
                                  ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
                                  : 'text-slate-800 dark:text-slate-200'
                              }`}>
                                {fmt(key ? item.data[key] : null, item.data)}
                              </span>
                              {ci === bestIdx && key && (
                                <p className="text-[9px] font-black text-emerald-500 mt-0.5">Best</p>
                              )}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sticky bottom bar */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-700 shadow-2xl"
        initial={{ y: 100 }} animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      >
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex-1 flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-black text-slate-500 dark:text-slate-400 shrink-0">Comparing:</span>
            {items.map(item => (
              <span key={item.id}
                className="inline-flex items-center gap-1 text-xs font-bold bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-full max-w-[160px] truncate">
                <span className="truncate">{getChipLabel(type, item.data)}</span>
                <button onClick={() => onRemove(item.id)} className="shrink-0 hover:text-red-500 transition-colors ml-0.5">×</button>
              </span>
            ))}
            {items.length < 3 && (
              <span className="text-[11px] text-slate-400 dark:text-slate-500 italic">
                + add {3 - items.length} more to compare
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={onClear}
              className="text-xs font-bold text-slate-400 hover:text-red-400 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              Clear
            </button>
            <button
              disabled={items.length < 2}
              onClick={() => setOpen(true)}
              className="text-xs font-bold px-4 py-2 rounded-xl text-white disabled:opacity-40 transition-opacity"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              Compare ({items.length}) →
            </button>
          </div>
        </div>
      </motion.div>
    </>
  );
}
