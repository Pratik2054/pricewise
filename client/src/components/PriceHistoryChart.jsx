import { useEffect, useState } from 'react';
import { getPriceHistory } from '../services/api';

function Sparkline({ data, color = '#4f46e5' }) {
  if (!data || data.length < 2) return null;
  const prices = data.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const w = 200, h = 48, pad = 4;
  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = pad + ((max - d.price) / range) * (h - pad * 2);
    return `${x},${y}`;
  }).join(' ');
  const last = pts.split(' ').pop().split(',');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 48 }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={color} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline fill="none" stroke={color} strokeWidth="2" points={pts} strokeLinecap="round" strokeLinejoin="round"/>
      <polygon fill="url(#sg)" points={`${pad},${h} ${pts} ${w-pad},${h}`}/>
      <circle cx={last[0]} cy={last[1]} r="3" fill={color}/>
    </svg>
  );
}

export default function PriceHistoryChart({ productId, store }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    getPriceHistory(productId, store)
      .then(data => setHistory(Array.isArray(data) ? data : []))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, [productId, store]);

  if (loading) return <div className="h-12 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse" />;
  if (history.length < 2) return null;

  const prices = history.map(d => d.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const latest = prices[prices.length - 1];
  const first = prices[0];
  const change = ((latest - first) / first * 100).toFixed(1);
  const isDown = latest <= first;

  return (
    <div className="rounded-xl border border-slate-100 dark:border-slate-700 p-3 bg-white dark:bg-slate-800">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Price History</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isDown ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
          {isDown ? '↓' : '↑'} {Math.abs(change)}%
        </span>
      </div>
      <Sparkline data={history} color={isDown ? '#10b981' : '#ef4444'} />
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-slate-400">Low ₹{min.toLocaleString('en-IN')}</span>
        <span className="text-[10px] text-slate-400">High ₹{max.toLocaleString('en-IN')}</span>
      </div>
    </div>
  );
}
