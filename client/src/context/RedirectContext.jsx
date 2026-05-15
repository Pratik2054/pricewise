import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RedirectCtx = createContext(null);

function RedirectModal({ info, onConfirm, onCancel }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[150] flex items-center justify-center p-4"
        style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(8px)' }}
        onClick={(e) => e.target === e.currentTarget && onCancel()}>
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

          {/* Header */}
          <div className="px-6 pt-6 pb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900">Redirecting to external site</h3>
                <p className="text-xs text-slate-400 mt-0.5">You're leaving PriceWise</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-medium">Platform</span>
                <span className="font-bold text-slate-800">{info.platform}</span>
              </div>
              {info.name && (
                <div className="flex items-start justify-between gap-3">
                  <span className="text-slate-400 font-medium shrink-0">Item</span>
                  <span className="font-semibold text-slate-700 text-right line-clamp-2">{info.name}</span>
                </div>
              )}
              {info.price && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-medium">Price</span>
                  <span className="font-black text-emerald-600 text-base">₹{Number(info.price).toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              You are being redirected to <strong className="text-slate-600">{info.platform}</strong> to complete your purchase or booking. PriceWise does not process payments.
            </p>
          </div>

          <div className="px-6 pb-6 flex gap-3">
            <button onClick={onCancel}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button onClick={onConfirm}
              className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white transition-colors"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              Continue →
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function RedirectProvider({ children }) {
  const [pending, setPending] = useState(null);

  const openRedirect = useCallback((url, platform, name, price) => {
    if (!url || !url.startsWith('http')) {
      alert('Booking link unavailable. Please search directly on the provider site.');
      return;
    }
    setPending({ url, platform, name: name || '', price: price || null });
  }, []);

  function handleConfirm() {
    if (pending?.url) window.open(pending.url, '_blank', 'noopener,noreferrer');
    setPending(null);
  }

  return (
    <RedirectCtx.Provider value={{ openRedirect }}>
      {children}
      {pending && <RedirectModal info={pending} onConfirm={handleConfirm} onCancel={() => setPending(null)} />}
    </RedirectCtx.Provider>
  );
}

export function useRedirect() {
  return useContext(RedirectCtx);
}
