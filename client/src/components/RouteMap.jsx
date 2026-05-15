import { motion } from 'framer-motion';

const T = {
  flight: { color: '#6366f1', icon: '✈️' },
  bus:    { color: '#f59e0b', icon: '🚌' },
  train:  { color: '#0ea5e9', icon: '🚆' },
};

export default function RouteMap({ from, to, type = 'flight', count = 0 }) {
  if (!from || !to) return null;
  const { color, icon } = T[type] || T.flight;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-premium px-5 py-3 mb-4 dark:bg-slate-800 dark:border-slate-700"
    >
      <div className="flex items-center gap-3">
        <div className="text-center min-w-[64px]">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-indigo-400 mx-auto mb-1 ring-4 ring-indigo-100 dark:ring-indigo-900/50" />
          <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">{from}</p>
        </div>

        <div className="flex-1 relative h-10">
          <svg viewBox="0 0 300 40" className="w-full h-full" preserveAspectRatio="none">
            <motion.path
              d="M 10 30 Q 150 5 290 30"
              fill="none"
              stroke={color}
              strokeWidth="1.5"
              strokeDasharray="7 4"
              strokeOpacity="0.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.1, ease: 'easeInOut' }}
            />
            <circle cx="10" cy="30" r="3.5" fill={color} opacity="0.7" />
            <circle cx="290" cy="30" r="3.5" fill="#f87171" opacity="0.7" />
          </svg>
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-base pointer-events-none"
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            {icon}
          </motion.div>
        </div>

        <div className="text-center min-w-[64px]">
          <div className="w-2.5 h-2.5 rounded-full bg-red-400 mx-auto mb-1 ring-4 ring-red-100 dark:ring-red-900/50" />
          <p className="text-sm font-black text-slate-800 dark:text-white leading-tight">{to}</p>
        </div>

        {count > 0 && (
          <span className="ml-1 text-xs font-bold text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
            {count} result{count !== 1 ? 's' : ''}
          </span>
        )}
      </div>
    </motion.div>
  );
}
