import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHistory } from '../context/HistoryContext';

const POPULAR_PRODUCTS = [
  'iPhone 16', 'iPhone 15', 'iPhone 14', 'iPhone charger',
  'Samsung Galaxy S24', 'Samsung Galaxy S23', 'Samsung 55 QLED TV',
  'MacBook Pro M3', 'MacBook Air M2', 'MacBook Air',
  'Dell XPS 15', 'HP Spectre x360',
  'Sony WH-1000XM5', 'Sony WH-1000XM4', 'AirPods Pro', 'AirPods',
  'Boat Airdopes', 'JBL Earphones',
  'Nike Air Max', 'Nike Running Shoes', 'Adidas Ultra Boost',
  'Canon Camera', 'Nikon D3500', 'GoPro Hero',
  'OnePlus 12', 'OnePlus Nord', 'Pixel 8',
  'Washing Machine', 'Air Conditioner', 'Refrigerator',
  'iPad Pro', 'iPad Air', 'Samsung Tab S9',
];

const POPULAR_CITIES = [
  'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata',
  'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Goa',
  'Lucknow', 'Nagpur', 'Bhopal', 'Patna', 'Varanasi', 'Amritsar',
];

function highlight(text, query) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-indigo-100 text-indigo-800 rounded px-0.5">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
}

function queryLabel(entry) {
  if (entry.type === 'product') return entry.query.q || '';
  if (entry.query?.from && entry.query?.to) return `${entry.query.from} → ${entry.query.to}`;
  return '';
}

const TYPE_ICON = { flight: '✈️', bus: '🚌', train: '🚆', product: '🛍️' };

export default function SearchAutocomplete({
  value, onChange, onSelect, placeholder,
  type = 'product',   // 'product' | 'city'
  className = '',
  inputClassName = '',
  autoFocus,
}) {
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const { history } = useHistory();

  const suggestions = useMemo(() => {
    const q = (value || '').toLowerCase().trim();
    const results = [];

    // Recent searches from history
    const recentRaw = history.filter(e => {
      if (type === 'city') return ['flight', 'bus', 'train'].includes(e.type);
      return e.type === 'product';
    });

    const recentLabels = recentRaw
      .map(e => ({ label: queryLabel(e), icon: TYPE_ICON[e.type], kind: 'recent', entry: e }))
      .filter(s => s.label && (!q || s.label.toLowerCase().includes(q)))
      .slice(0, 3);

    if (recentLabels.length) {
      results.push({ header: '🕘 Recent', items: recentLabels });
    }

    // Popular suggestions
    const pool = type === 'city' ? POPULAR_CITIES : POPULAR_PRODUCTS;
    const popular = pool
      .filter(p => !q || p.toLowerCase().includes(q))
      .slice(0, q ? 6 : 5)
      .map(label => ({ label, icon: type === 'city' ? '📍' : '🔥', kind: 'popular' }));

    if (popular.length) {
      results.push({ header: q ? '🔍 Suggestions' : '🔥 Popular', items: popular });
    }

    return results;
  }, [value, history, type]);

  const flatItems = useMemo(() => suggestions.flatMap(g => g.items), [suggestions]);
  const hasItems = flatItems.length > 0;

  useEffect(() => { setActiveIdx(-1); }, [value]);

  function handleKeyDown(e) {
    if (!open || !hasItems) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(i => Math.min(i + 1, flatItems.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      if (activeIdx >= 0 && flatItems[activeIdx]) {
        e.preventDefault();
        select(flatItems[activeIdx]);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  }

  function select(item) {
    const val = item.kind === 'recent' ? queryLabel(item.entry) : item.label;
    onChange(val);
    onSelect?.(val, item);
    setOpen(false);
    inputRef.current?.blur();
  }

  // Scroll active item into view
  useEffect(() => {
    if (activeIdx >= 0 && listRef.current) {
      const el = listRef.current.querySelectorAll('[data-item]')[activeIdx];
      el?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIdx]);

  let flatIdx = -1;

  return (
    <div className={`relative ${className}`}>
      <input
        ref={inputRef}
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className={inputClassName}
        autoComplete="off"
      />

      <AnimatePresence>
        {open && hasItems && (
          <motion.div
            ref={listRef}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 max-h-80 overflow-y-auto">
            {suggestions.map((group, gi) => (
              <div key={gi}>
                <div className="px-3 pt-2.5 pb-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{group.header}</span>
                </div>
                {group.items.map((item) => {
                  flatIdx++;
                  const idx = flatIdx;
                  const isActive = activeIdx === idx;
                  return (
                    <div
                      key={`${gi}-${idx}`}
                      data-item
                      onMouseDown={() => select(item)}
                      className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${isActive ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}>
                      <span className="text-base shrink-0">{item.icon}</span>
                      <span className={`text-sm font-medium ${isActive ? 'text-indigo-700' : 'text-slate-700'}`}>
                        {highlight(item.label, value)}
                      </span>
                      {item.kind === 'recent' && (
                        <span className="ml-auto text-[10px] text-slate-300 font-medium">Recent</span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            <div className="h-2" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
