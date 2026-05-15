import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useState } from 'react';

const TYPE_META = {
  flight: { icon: '✈️', color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300', label: 'Flight' },
  bus:    { icon: '🚌', color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',     label: 'Bus'    },
  train:  { icon: '🚆', color: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',             label: 'Train'  },
  product:{ icon: '🛍️', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', label: 'Product' },
};

function itemLabel(type, data) {
  if (type === 'flight') return `${data.airline || ''} · ${data.from?.city || ''} → ${data.to?.city || ''}`;
  if (type === 'bus')    return `${data.operator || ''} · ${data.from?.city || ''} → ${data.to?.city || ''}`;
  if (type === 'train')  return `${data.trainName || ''} · ${data.from?.city || ''} → ${data.to?.city || ''}`;
  return data.name || 'Product';
}

function buildUrl(type, data) {
  if (type === 'product') return `/results?q=${encodeURIComponent(data.name || '')}`;
  const p = new URLSearchParams({ from: data.from?.city || '', to: data.to?.city || '' });
  return `/${type === 'flight' ? 'flights' : type === 'bus' ? 'buses' : 'trains'}?${p}`;
}

export default function SavedPage() {
  const { items, toggle } = useWishlist();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? items : items.filter(i => i.type === filter);

  async function handleRemove(e, item) {
    e.stopPropagation();
    await toggle(item.type, item.item_data);
    addToast('Removed from saved', 'info');
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">❤️</span>
          <div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">Saved Items</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {user ? 'Synced across your devices' : 'Login to sync across devices'}
            </p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-5 flex-wrap">
          {['all', 'flight', 'bus', 'train', 'product'].map(t => (
            <button key={t} onClick={() => setFilter(t)}
              className={`text-xs font-bold px-3.5 py-1.5 rounded-xl capitalize transition-all ${
                filter === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300'
              }`}>
              {t === 'all' ? `All (${items.length})` : `${TYPE_META[t]?.icon} ${t}`}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="card-premium p-10 text-center dark:bg-slate-800">
            <div className="text-5xl mb-3">{filter === 'all' ? '💔' : TYPE_META[filter]?.icon}</div>
            <p className="font-bold text-slate-700 dark:text-slate-300">
              {filter === 'all' ? 'No saved items yet' : `No saved ${filter}s`}
            </p>
            <p className="text-sm text-slate-400 dark:text-slate-500 mt-1 mb-4">
              Tap the ❤️ on any result to save it here
            </p>
            <button onClick={() => navigate('/')}
              className="text-sm font-bold px-4 py-2 rounded-xl text-white"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              Explore Now →
            </button>
          </div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {filtered.map(item => {
                const meta = TYPE_META[item.type] || TYPE_META.product;
                const data = item.item_data;
                const price = data.price;
                return (
                  <motion.div
                    key={item.item_key}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 40 }}
                    className="card-premium p-4 flex items-center gap-4 cursor-pointer hover:border-indigo-200 dark:bg-slate-800 dark:border-slate-700 dark:hover:border-indigo-500"
                    onClick={() => navigate(buildUrl(item.type, data))}>
                    <span className={`text-base px-2.5 py-1.5 rounded-xl border font-bold ${meta.color}`}>{meta.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white text-sm truncate">{itemLabel(item.type, data)}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{meta.label}</span>
                        {price && <span className="text-xs font-black text-emerald-600">₹{Number(price).toLocaleString('en-IN')}</span>}
                      </div>
                    </div>
                    <button
                      onClick={e => handleRemove(e, item)}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-red-50 dark:bg-red-900/30 text-red-400 hover:bg-red-100 transition-colors shrink-0">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
