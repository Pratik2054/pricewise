import { useMemo } from 'react';

export default function FilterPanel({ results, filters, onChange }) {
  const options = useMemo(() => {
    const brands = new Set(), categories = new Set(), platforms = new Set();
    let lo = Infinity, hi = 0;
    results.forEach((p) => {
      if (p.brand) brands.add(p.brand);
      if (p.category) categories.add(p.category);
      p.stores.forEach((s) => {
        platforms.add(s.store);
        if (s.price < lo) lo = s.price;
        if (s.price > hi) hi = s.price;
      });
    });
    return {
      brands: [...brands].sort(),
      categories: [...categories].sort(),
      platforms: [...platforms].sort(),
      minPrice: lo === Infinity ? 0 : Math.floor(lo),
      maxPrice: hi === 0 ? 100000 : Math.ceil(hi),
    };
  }, [results]);

  function toggle(key, value) {
    const cur = filters[key] || [];
    onChange({ ...filters, [key]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value] });
  }

  function clearAll() {
    onChange({ brands: [], categories: [], platforms: [], minRating: 0 });
  }

  const activeCount =
    (filters.brands?.length || 0) +
    (filters.categories?.length || 0) +
    (filters.platforms?.length || 0) +
    (filters.minRating > 0 ? 1 : 0);

  return (
    <aside className="w-72 shrink-0 hidden lg:block">
      <div className="card-premium p-5 sticky top-[120px]">

        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707v5.172a1 1 0 01-.553.894l-4 2A1 1 0 019 21v-7.172a1 1 0 00-.293-.707L2.293 6.707A1 1 0 012 6V4z" />
            </svg>
            <span className="font-bold text-slate-800 text-sm">Filters</span>
            {activeCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                {activeCount}
              </span>
            )}
          </div>
          {activeCount > 0 && (
            <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 font-semibold transition-colors">
              Clear all
            </button>
          )}
        </div>

        {/* Platform */}
        <Section title="Platform" icon="🏪">
          {options.platforms.map((p) => (
            <FilterCheck
              key={p}
              label={p}
              checked={filters.platforms?.includes(p)}
              onChange={() => toggle('platforms', p)}
            />
          ))}
        </Section>

        {/* Category */}
        {options.categories.length > 1 && (
          <Section title="Category" icon="📂">
            {options.categories.map((c) => (
              <FilterCheck
                key={c}
                label={c}
                checked={filters.categories?.includes(c)}
                onChange={() => toggle('categories', c)}
              />
            ))}
          </Section>
        )}

        {/* Brand */}
        {options.brands.length > 1 && (
          <Section title="Brand" icon="🏷️">
            {options.brands.map((b) => (
              <FilterCheck
                key={b}
                label={b}
                checked={filters.brands?.includes(b)}
                onChange={() => toggle('brands', b)}
              />
            ))}
          </Section>
        )}

        {/* Price range */}
        <Section title="Price Range" icon="💰">
          <div className="space-y-3 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Min</span>
                <span className="text-indigo-600 font-bold">
                  ₹{(filters.priceMin ?? options.minPrice).toLocaleString('en-IN')}
                </span>
              </div>
              <input type="range"
                min={options.minPrice} max={options.maxPrice}
                value={filters.priceMin ?? options.minPrice}
                onChange={(e) => onChange({ ...filters, priceMin: parseInt(e.target.value, 10) })}
                className="w-full" style={{ accentColor: '#4f46e5' }}
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-slate-400 font-medium">
                <span>Max</span>
                <span className="text-indigo-600 font-bold">
                  ₹{(filters.priceMax ?? options.maxPrice).toLocaleString('en-IN')}
                </span>
              </div>
              <input type="range"
                min={options.minPrice} max={options.maxPrice}
                value={filters.priceMax ?? options.maxPrice}
                onChange={(e) => onChange({ ...filters, priceMax: parseInt(e.target.value, 10) })}
                className="w-full" style={{ accentColor: '#4f46e5' }}
              />
            </div>
          </div>
        </Section>

        {/* Min rating */}
        <Section title="Minimum Rating" icon="⭐">
          <div className="grid grid-cols-4 gap-1.5 pt-1">
            {[3, 3.5, 4, 4.5].map((r) => (
              <button
                key={r}
                onClick={() => onChange({ ...filters, minRating: filters.minRating === r ? 0 : r })}
                className={`py-1.5 text-xs rounded-lg font-semibold border transition-all ${
                  filters.minRating === r
                    ? 'bg-amber-400 border-amber-400 text-white shadow-sm'
                    : 'border-slate-200 text-slate-500 hover:border-amber-300 hover:text-amber-600 bg-white'
                }`}
              >
                {r}★
              </button>
            ))}
          </div>
        </Section>
      </div>
    </aside>
  );
}

function Section({ title, icon, children }) {
  return (
    <div className="mb-5 pt-5 border-t border-slate-100">
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
        <span>{icon}</span> {title}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function FilterCheck({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer group py-0.5">
      <input
        type="checkbox"
        checked={!!checked}
        onChange={onChange}
        className="filter-checkbox"
      />
      <span className={`text-sm transition-colors ${checked ? 'text-indigo-700 font-semibold' : 'text-slate-600 group-hover:text-slate-900'}`}>
        {label}
      </span>
    </label>
  );
}
