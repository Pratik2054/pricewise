import { useState } from 'react';
import PriceCard from './PriceCard';
import StarRating from './StarRating';
import ReviewSection from './ReviewSection';

const SORTS = [
  { value: 'price_asc',  label: '↑ Price'    },
  { value: 'price_desc', label: '↓ Price'    },
  { value: 'discount',   label: '% Discount' },
  { value: 'rating',     label: '⭐ Rating'  },
];

export default function ProductResult({ product, onTrackPrice }) {
  const [sortBy, setSortBy] = useState('price_asc');
  const [showAll, setShowAll] = useState(false);

  const inStock = product.stores.filter((s) => s.in_stock);
  const bestPrice = inStock.length ? Math.min(...inStock.map((s) => s.price)) : null;
  const maxDiscount = Math.max(...product.stores.map((s) => s.discount || 0));
  const avgRating = (product.stores.reduce((a, s) => a + parseFloat(s.rating || 0), 0) / product.stores.length).toFixed(1);

  const sorted = [...product.stores].sort((a, b) => {
    if (sortBy === 'price_asc')  return a.price - b.price;
    if (sortBy === 'price_desc') return b.price - a.price;
    if (sortBy === 'discount')   return (b.discount || 0) - (a.discount || 0);
    if (sortBy === 'rating')     return parseFloat(b.rating) - parseFloat(a.rating);
    return 0;
  });

  const displayed = showAll ? sorted : sorted.slice(0, 3);

  return (
    <div className="card-premium overflow-hidden animate-fade-in">

      {/* ── Product Header ──────────────────────────────── */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex gap-5">
          {/* Image */}
          <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shrink-0 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-contain p-2 hover:scale-105 transition-transform duration-300"
              onError={(e) => { e.target.src = `https://via.placeholder.com/112?text=${encodeURIComponent(product.brand || 'Item')}`; }}
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap gap-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">
                {product.category}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                {product.brand}
              </span>
            </div>

            <h2 className="text-lg font-bold text-slate-900 leading-snug line-clamp-2 mb-3">
              {product.name}
            </h2>

            {/* Stats row */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              {bestPrice && (
                <div>
                  <span className="text-slate-400 text-xs">Best price</span>
                  <p className="text-2xl font-black text-emerald-600">
                    ₹{bestPrice.toLocaleString('en-IN')}
                  </p>
                </div>
              )}
              {maxDiscount > 0 && (
                <div className="text-center">
                  <span className="text-slate-400 text-xs block">Max off</span>
                  <span className="text-xl font-black text-orange-500">{maxDiscount}%</span>
                </div>
              )}
              <div className="text-center">
                <span className="text-slate-400 text-xs block">Avg rating</span>
                <StarRating rating={parseFloat(avgRating)} reviews={null} />
              </div>
              <div className="text-center">
                <span className="text-slate-400 text-xs block">Stores</span>
                <span className="font-bold text-slate-700">{product.stores.length}</span>
              </div>

              {/* Track price button */}
              {onTrackPrice && inStock.length > 0 && (
                <button
                  onClick={() => onTrackPrice(product)}
                  className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 px-3 py-2 rounded-xl transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  Track Price
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Sort bar ────────────────────────────────────── */}
      <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide mr-1">Sort</span>
        {SORTS.map((s) => (
          <button
            key={s.value}
            onClick={() => setSortBy(s.value)}
            className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all ${
              sortBy === s.value
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-500 hover:border-indigo-300 hover:text-indigo-600'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ── Price rows ──────────────────────────────────── */}
      <div className="px-6 py-4 space-y-1 divide-y divide-slate-50">
        {displayed.map((store, i) => (
          <PriceCard
            key={`${store.store}-${i}`}
            storeData={store}
            productName={product.name}
            isBest={store.in_stock && bestPrice !== null && store.price === bestPrice}
          />
        ))}
      </div>

      {sorted.length > 3 && (
        <div className="px-6 pb-4 text-center">
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold hover:underline underline-offset-2"
          >
            {showAll ? '↑ Show less' : `↓ Show ${sorted.length - 3} more store${sorted.length - 3 > 1 ? 's' : ''}`}
          </button>
        </div>
      )}

      <ReviewSection productName={product.name} />
    </div>
  );
}
