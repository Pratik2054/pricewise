import { useState } from 'react';
import StarRating from './StarRating';
import ReviewSection from './ReviewSection';
import PriceHistoryChart from './PriceHistoryChart';

function isDirectUrl(url) {
  if (!url) return false;
  try {
    const u = new URL(url);
    return (u.protocol === 'https:' || u.protocol === 'http:') &&
           !u.hostname.includes('google.');
  } catch {
    return false;
  }
}

function StoreLogo({ favicon, logo, color, store }) {
  const [imgFailed, setImgFailed] = useState(false);

  if (favicon && !imgFailed) {
    return (
      <div className="w-10 h-7 rounded-md bg-white border border-slate-100 flex items-center justify-center shadow-sm overflow-hidden shrink-0">
        <img
          src={favicon}
          alt={store}
          className="w-6 h-6 object-contain"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <span
      className="w-10 h-7 rounded-md text-white text-[10px] font-black flex items-center justify-center shadow-sm shrink-0"
      style={{ backgroundColor: color }}
    >
      {logo}
    </span>
  );
}

export default function ComparisonTable({ product, onTrackPrice }) {
  const [showHistory, setShowHistory] = useState(false);
  const sorted = [...product.stores].sort((a, b) => a.price - b.price);
  const bestPrice = sorted.find((s) => s.in_stock)?.price;

  return (
    <div className="card-premium overflow-hidden animate-fade-in">

      {/* Product header */}
      <div className="flex items-center gap-4 p-5 border-b border-slate-100">
        <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-contain p-1 hover:scale-105 transition-transform duration-300"
            onError={(e) => { e.target.src = `https://placehold.co/64x64/f1f5f9/94a3b8?text=${encodeURIComponent(product.brand || '?')}`; }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-2 mb-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">{product.category}</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">{product.brand}</span>
            {bestPrice && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                Best ₹{bestPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          <h2 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">{product.name}</h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowHistory(v => !v)}
            title="Price history"
            className={`w-9 h-9 flex items-center justify-center rounded-xl transition-colors ${showHistory ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600'}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
          </button>
          {onTrackPrice && (
            <button
              onClick={() => onTrackPrice(product)}
              title="Track price drop"
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-600 hover:text-amber-800 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Price history panel */}
      {showHistory && (
        <div className="px-5 py-4 border-b border-slate-100 bg-slate-50/50">
          <PriceHistoryChart productId={product.id} />
        </div>
      )}

      {/* Column headers */}
      <div className="hidden sm:grid grid-cols-[170px_1fr_110px_80px_110px_130px] text-[11px] font-bold text-slate-400 uppercase tracking-widest px-5 py-2.5 bg-slate-50 border-b border-slate-100">
        <span>Store</span>
        <span>Rating</span>
        <span>Price</span>
        <span>Off</span>
        <span>Delivery</span>
        <span className="text-right">Action</span>
      </div>

      {/* Rows */}
      {sorted.map((s, idx) => {
        const isBest = s.in_stock && s.price === bestPrice;
        const hasValidUrl = isDirectUrl(s.url) && s.in_stock;

        return (
          <div
            key={`${s.store}-${idx}`}
            className={`grid grid-cols-1 sm:grid-cols-[170px_1fr_110px_80px_110px_130px] items-center px-5 py-3.5 border-b border-slate-50 last:border-0 gap-2 transition-colors hover:bg-indigo-50/30 ${isBest ? 'bg-emerald-50/60' : ''}`}
          >
            {/* Store with favicon */}
            <div className="flex items-center gap-2.5">
              {isBest && <span className="badge-best hidden sm:inline shrink-0">BEST</span>}
              <StoreLogo favicon={s.favicon} logo={s.logo} color={s.color} store={s.store} />
              <span className="text-sm font-semibold text-slate-700 truncate">{s.store}</span>
            </div>

            {/* Rating */}
            <div><StarRating rating={parseFloat(s.rating)} reviews={s.reviews} /></div>

            {/* Price */}
            <div>
              <p className={`font-black text-lg ${isBest ? 'text-emerald-700' : 'text-slate-900'}`}>
                ₹{s.price.toLocaleString('en-IN')}
              </p>
              {s.original_price > s.price && (
                <p className="text-xs text-slate-400 line-through">₹{s.original_price.toLocaleString('en-IN')}</p>
              )}
            </div>

            {/* Discount */}
            <div>
              {s.discount > 0
                ? <span className="badge-discount">{s.discount}%</span>
                : <span className="text-slate-300 text-xs">—</span>}
            </div>

            {/* Delivery */}
            <div className="text-sm">
              {s.in_stock
                ? <span className="text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {s.delivery_days} day{s.delivery_days > 1 ? 's' : ''}
                  </span>
                : <span className="text-red-400 text-xs flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                    Out of stock
                  </span>}
            </div>

            {/* Action — hard-guards: Google URL = never clickable */}
            <div className="sm:text-right">
              {hasValidUrl ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-buy inline-flex items-center gap-1.5"
                >
                  Go to Site
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                </a>
              ) : (
                <span className="btn-buy inline-flex items-center gap-1.5 opacity-40 cursor-not-allowed select-none">
                  {!s.in_stock ? 'Out of stock' : 'Unavailable'}
                </span>
              )}
            </div>
          </div>
        );
      })}

      <ReviewSection productName={product.name} />
    </div>
  );
}
