import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createPriceAlert } from '../services/api';

export default function PriceAlertModal({ product, onClose }) {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || product.name;

  const inStockStores = product.stores.filter((s) => s.in_stock && s.url);
  const lowestPrice = inStockStores.length > 0
    ? Math.min(...inStockStores.map((s) => s.price))
    : product.stores[0]?.price || 0;

  const [email, setEmail]             = useState('');
  const [targetPrice, setTargetPrice] = useState(Math.floor(lowestPrice * 0.9));
  const [selectedStore, setSelected]  = useState('any');
  const [status, setStatus]           = useState('idle');
  const [message, setMessage]         = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    if (targetPrice >= lowestPrice) {
      setStatus('error');
      setMessage(`Target price must be below the current lowest ₹${lowestPrice.toLocaleString('en-IN')}`);
      return;
    }
    setStatus('loading');

    const storeData = selectedStore === 'any'
      ? inStockStores.find((s) => s.price === lowestPrice)
      : inStockStores.find((s) => s.store === selectedStore);

    try {
      const result = await createPriceAlert({
        email,
        product_name:  product.name,
        product_image: product.image,
        search_query:  searchQuery,
        store_name:    selectedStore === 'any' ? null : selectedStore,
        target_price:  targetPrice,
        current_price: storeData?.price || lowestPrice,
        product_url:   storeData?.url   || null,
      });
      setStatus('success');
      setMessage(result.message);
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.error || 'Failed to set alert. Please try again.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">

        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-5 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">Track Price Drop</h2>
              <p className="text-indigo-200 text-xs mt-0.5">Get an email when price falls</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white transition-colors mt-0.5"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">

          {/* Product preview */}
          <div className="flex gap-3 mb-5 p-3 bg-slate-50 rounded-xl border border-slate-100">
            <img
              src={product.image}
              alt={product.name}
              className="w-14 h-14 object-contain rounded-lg bg-white border border-slate-100 shrink-0"
              onError={(e) => { e.target.src = `https://placehold.co/56x56/f1f5f9/94a3b8?text=${encodeURIComponent(product.brand || '?')}`; }}
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 line-clamp-2">{product.name}</p>
              <p className="text-emerald-600 font-bold text-sm mt-0.5">
                Current lowest: ₹{lowestPrice.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {status === 'success' ? (
            <div className="text-center py-5">
              <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">Alert Set!</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{message}</p>
              <button
                onClick={onClose}
                className="mt-5 btn-gradient px-8 py-2.5 rounded-xl text-sm font-semibold"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                  Alert me when price drops to (₹)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={lowestPrice - 1}
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(parseInt(e.target.value, 10))}
                  className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Must be below ₹{lowestPrice.toLocaleString('en-IN')}
                </p>
              </div>

              {inStockStores.length > 1 && (
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">
                    Track on
                  </label>
                  <select
                    value={selectedStore}
                    onChange={(e) => setSelected(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:border-indigo-400 outline-none transition-all"
                  >
                    <option value="any">Any store (best price)</option>
                    {inStockStores.map((s) => (
                      <option key={s.store} value={s.store}>
                        {s.store} — ₹{s.price.toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {status === 'error' && (
                <div className="flex items-start gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl border border-red-100">
                  <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn-gradient w-full py-3 rounded-xl text-sm font-bold disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {status === 'loading' ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Setting alert...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    Set Price Alert
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
