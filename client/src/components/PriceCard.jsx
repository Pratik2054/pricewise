import { useState } from 'react';
import StarRating from './StarRating';
import { useRedirect } from '../context/RedirectContext';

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
      <div className="w-11 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center shadow-sm overflow-hidden shrink-0">
        <img
          src={favicon}
          alt={store}
          className="w-7 h-7 object-contain"
          onError={() => setImgFailed(true)}
        />
      </div>
    );
  }

  return (
    <span
      className="w-11 h-8 rounded-lg text-white text-[10px] font-black flex items-center justify-center shadow-sm shrink-0"
      style={{ backgroundColor: color }}
    >
      {logo}
    </span>
  );
}

export default function PriceCard({ storeData, isBest, productName }) {
  const { store, logo, color, favicon, price, original_price, discount, rating, reviews, url, in_stock, delivery_days } = storeData;
  const { openRedirect } = useRedirect();
  const savings = original_price - price;
  const hasValidUrl = isDirectUrl(url) && in_stock;

  return (
    <div className={`price-row flex items-center justify-between gap-4 p-4 rounded-xl ${isBest ? 'price-row-best' : ''}`}>

      {/* Store info */}
      <div className="flex items-center gap-3 min-w-0">
        {isBest && <span className="badge-best shrink-0 hidden sm:inline">BEST</span>}
        <div className="flex items-center gap-2.5 shrink-0">
          <StoreLogo favicon={favicon} logo={logo} color={color} store={store} />
          <div>
            <p className="text-sm font-bold text-slate-800 leading-tight">{store}</p>
            <StarRating rating={parseFloat(rating)} reviews={reviews} />
          </div>
        </div>
      </div>

      {/* Price */}
      <div className="text-center shrink-0">
        <p className={`text-xl font-black ${isBest ? 'text-emerald-700' : 'text-slate-900'}`}>
          ₹{parseFloat(price).toLocaleString('en-IN')}
        </p>
        {savings > 0 && (
          <div className="flex items-center gap-1.5 justify-center mt-0.5">
            <span className="text-xs text-slate-400 line-through">
              ₹{parseFloat(original_price).toLocaleString('en-IN')}
            </span>
            <span className="badge-discount">{discount}% off</span>
          </div>
        )}
        {savings > 0 && (
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            Save ₹{savings.toLocaleString('en-IN')}
          </p>
        )}
      </div>

      {/* Delivery + CTA */}
      <div className="flex items-center gap-4 shrink-0">
        <div className="hidden md:block text-right">
          <span className={`flex items-center gap-1 text-xs font-medium ${in_stock ? 'text-emerald-600' : 'text-red-500'}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${in_stock ? 'bg-emerald-500' : 'bg-red-500'}`} />
            {in_stock ? `${delivery_days}d delivery` : 'Out of stock'}
          </span>
        </div>

        {hasValidUrl ? (
          <button
            onClick={() => openRedirect(url, store, productName, price)}
            className="btn-buy">
            Go to Site ↗
          </button>
        ) : (
          <span className="btn-buy opacity-40 cursor-not-allowed select-none">
            {!in_stock ? 'Out of stock' : 'Unavailable'}
          </span>
        )}
      </div>
    </div>
  );
}
