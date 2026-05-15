import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from '../context/HistoryContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from './ConfirmModal';

const TYPE_META = {
  flight: { icon: '✈️', color: 'bg-indigo-50 text-indigo-700 border-indigo-100', label: 'Flight' },
  bus:    { icon: '🚌', color: 'bg-amber-50 text-amber-700 border-amber-100',     label: 'Bus'    },
  train:  { icon: '🚆', color: 'bg-sky-50 text-sky-700 border-sky-100',           label: 'Train'  },
  product:{ icon: '🛍️', color: 'bg-emerald-50 text-emerald-700 border-emerald-100', label: 'Product' },
};

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function queryLabel(type, query) {
  if (type === 'product') return query.q || query.query || '';
  if (query.from && query.to) return `${query.from} → ${query.to}`;
  return JSON.stringify(query);
}

function buildUrl(type, query) {
  const p = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => v && p.set(k, v));
  const routes = { flight: '/flights', bus: '/buses', train: '/trains', product: '/results' };
  return `${routes[type] || '/results'}?${p.toString()}`;
}

export default function SearchHistoryPanel({ onSearch }) {
  const { history, removeEntry, clearAll } = useHistory();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [confirmDelete, setConfirmDelete] = useState(null); // entry id or 'all'

  function handleClick(entry) {
    navigate(buildUrl(entry.type, entry.query));
    if (onSearch) onSearch();
  }

  async function doDelete(id) {
    await removeEntry(id);
    setConfirmDelete(null);
    addToast('Search removed from history', 'info');
  }

  async function doClearAll() {
    await clearAll();
    setConfirmDelete(null);
    addToast('History cleared', 'info');
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-10">
        <div className="text-4xl mb-3">🔍</div>
        <p className="font-bold text-slate-700 text-sm">No search history yet</p>
        <p className="text-xs text-slate-400 mt-1">Your recent searches will appear here</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-black text-slate-500 uppercase tracking-widest">
          {history.length} Recent Search{history.length !== 1 ? 'es' : ''}
        </p>
        <button onClick={() => setConfirmDelete('all')}
          className="text-xs text-red-500 hover:text-red-700 font-semibold px-2.5 py-1 rounded-lg hover:bg-red-50 transition-colors">
          Clear all
        </button>
      </div>

      {!user && (
        <div className="flex items-center gap-2.5 bg-indigo-50 border border-indigo-100 rounded-xl px-3.5 py-3 mb-4">
          <span className="text-lg">💡</span>
          <p className="text-xs text-indigo-700 font-medium leading-snug">
            Login to save your searches across devices
          </p>
        </div>
      )}

      <AnimatePresence initial={false}>
        <div className="space-y-2">
          {history.map((entry) => {
            const meta = TYPE_META[entry.type] || TYPE_META.product;
            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-white hover:border-indigo-200 hover:shadow-sm transition-all group cursor-pointer"
                onClick={() => handleClick(entry)}>
                <span className={`text-sm px-2 py-1 rounded-lg border font-bold ${meta.color}`}>
                  {meta.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800 truncate">{queryLabel(entry.type, entry.query)}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">{meta.label}</span>
                    {entry.query.date && <span className="text-[10px] text-slate-400">{entry.query.date}</span>}
                    <span className="text-[10px] text-slate-300">·</span>
                    <span className="text-[10px] text-slate-400">{timeAgo(entry.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-indigo-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity mr-1">
                    Search again →
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setConfirmDelete(entry.id); }}
                    className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-red-50 text-slate-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      {/* Confirm delete single */}
      {confirmDelete && confirmDelete !== 'all' && (
        <ConfirmModal
          title="Delete this search?"
          message="This search will be removed from your history. This action cannot be undone."
          confirmLabel="Delete"
          variant="danger"
          onConfirm={() => doDelete(confirmDelete)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}

      {/* Confirm clear all */}
      {confirmDelete === 'all' && (
        <ConfirmModal
          title="Clear all history?"
          message="All your saved searches will be permanently deleted. This action cannot be undone."
          confirmLabel="Clear all"
          variant="danger"
          onConfirm={doClearAll}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}
