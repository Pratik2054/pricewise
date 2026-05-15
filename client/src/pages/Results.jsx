import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { searchProducts } from '../services/api';
import { useHistory } from '../context/HistoryContext';
import FilterPanel from '../components/FilterPanel';
import ProductResult from '../components/ProductResult';
import ComparisonTable from '../components/ComparisonTable';
import PriceAlertModal from '../components/PriceAlertModal';
import SkeletonLoader from '../components/SkeletonLoader';
import ShareButton from '../components/ShareButton';

const SORTS = [
  { value: 'price_asc',  label: '↑ Price'    },
  { value: 'price_desc', label: '↓ Price'    },
  { value: 'discount',   label: '% Off'      },
  { value: 'rating',     label: '⭐ Rating'  },
];

const DEFAULT_FILTERS = { brands: [], categories: [], platforms: [], minRating: 0 };

export default function Results() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [results, setResults]       = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);
  const [view, setView]             = useState('table');
  const [sortBy, setSortBy]         = useState('price_asc');
  const [filters, setFilters]       = useState(DEFAULT_FILTERS);
  const [alertProduct, setAlert]    = useState(null);
  const [mobileFilters, setMobileF] = useState(false);
  const { addEntry } = useHistory();
  const savedQuery = useRef('');

  const fetchResults = useCallback(async () => {
    if (!query || query.trim().length < 2) return;
    setLoading(true);
    setError(null);
    setFilters(DEFAULT_FILTERS);
    try {
      const data = await searchProducts(query);
      setResults(data.results || []);
      if (query !== savedQuery.current) {
        savedQuery.current = query;
        addEntry('product', { q: query });
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [query, addEntry]);

  useEffect(() => { fetchResults(); }, [fetchResults]);

  const filtered = useMemo(() => {
    let out = results.map((product) => {
      let stores = product.stores;
      if (filters.platforms?.length) stores = stores.filter((s) => filters.platforms.includes(s.store));
      if (filters.minRating > 0)     stores = stores.filter((s) => parseFloat(s.rating) >= filters.minRating);
      if (filters.priceMin !== undefined) stores = stores.filter((s) => s.price >= filters.priceMin);
      if (filters.priceMax !== undefined) stores = stores.filter((s) => s.price <= filters.priceMax);
      return { ...product, stores };
    });
    if (filters.brands?.length)     out = out.filter((p) => filters.brands.includes(p.brand));
    if (filters.categories?.length) out = out.filter((p) => filters.categories.includes(p.category));
    out = out.filter((p) => p.stores.length > 0);
    out.sort((a, b) => {
      const aS = [...a.stores].sort((x, y) => x.price - y.price)[0];
      const bS = [...b.stores].sort((x, y) => x.price - y.price)[0];
      if (sortBy === 'price_asc')  return (aS?.price || 0) - (bS?.price || 0);
      if (sortBy === 'price_desc') return (bS?.price || 0) - (aS?.price || 0);
      if (sortBy === 'discount')   return (bS?.discount || 0) - (aS?.discount || 0);
      if (sortBy === 'rating')     return parseFloat(bS?.rating || 0) - parseFloat(aS?.rating || 0);
      return 0;
    });
    return out;
  }, [results, filters, sortBy]);

  const activeFilters =
    (filters.brands?.length || 0) + (filters.categories?.length || 0) +
    (filters.platforms?.length || 0) + (filters.minRating > 0 ? 1 : 0);

  return (
    <div className="min-h-screen bg-slate-50 page-enter">

      {/* ── Sticky toolbar ───────────────────────────────── */}
      <div className="bg-white/80 backdrop-blur border-b border-slate-200 sticky top-[61px] z-40">
        <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center gap-3 flex-wrap">

          {/* Mobile filter toggle */}
          <button
            onClick={() => setMobileF(!mobileFilters)}
            className="lg:hidden flex items-center gap-1.5 text-sm font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707v5.172a1 1 0 01-.553.894l-4 2A1 1 0 019 21v-7.172a1 1 0 00-.293-.707L2.293 6.707A1 1 0 012 6V4z" />
            </svg>
            Filters
            {activeFilters > 0 && (
              <span className="w-4 h-4 bg-indigo-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{activeFilters}</span>
            )}
          </button>

          {/* Sort pills */}
          <div className="flex items-center gap-1.5 flex-1">
            <span className="text-xs text-slate-400 font-semibold hidden sm:block mr-1">Sort:</span>
            {SORTS.map((s) => (
              <button
                key={s.value}
                onClick={() => setSortBy(s.value)}
                className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all border ${
                  sortBy === s.value
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex bg-slate-100 rounded-xl overflow-hidden p-0.5 border border-slate-200">
            {[
              { v: 'table', icon: 'M3 10h18M3 14h18M10 3v18M14 3v18' },
              { v: 'card',  icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
            ].map(({ v, icon }) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`p-1.5 rounded-lg transition-all ${view === v ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={icon} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-400 mb-5 flex-wrap">
          <Link to="/" className="hover:text-indigo-600 font-medium transition-colors">Home</Link>
          <span>/</span>
          <span className="text-slate-700 font-semibold">&quot;{query}&quot;</span>
          {!loading && results.length > 0 && (
            <span className="text-slate-400">— {filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          )}
          {!loading && results.length > 0 && (
            <div className="ml-auto">
              <ShareButton title={`${query} — Best Prices on PriceWise`} />
            </div>
          )}
        </div>

        {loading && <SkeletonLoader count={4} />}

        {!loading && error && (
          <div className="card-premium p-14 text-center max-w-lg mx-auto">
            <p className="text-5xl mb-4">⚠️</p>
            <p className="text-red-600 font-bold text-lg mb-2">Something went wrong</p>
            <p className="text-slate-400 mb-5 text-sm">{error}</p>
            <button onClick={fetchResults} className="btn-gradient px-8 py-2.5 rounded-xl text-sm">Retry</button>
          </div>
        )}

        {!loading && !error && (
          <div className="flex gap-6">
            {/* Filter sidebar */}
            <div>
              {results.length > 0 && (
                <FilterPanel results={results} filters={filters} onChange={setFilters} />
              )}
            </div>

            {/* Results */}
            <div className="flex-1 min-w-0">
              {/* Mobile filter panel */}
              {mobileFilters && results.length > 0 && (
                <div className="lg:hidden mb-4 card-premium p-4">
                  <FilterPanel results={results} filters={filters} onChange={setFilters} />
                </div>
              )}

              {filtered.length === 0 ? (
                <div className="card-premium p-14 text-center">
                  <p className="text-6xl mb-4">{results.length > 0 ? '🔽' : '🔍'}</p>
                  <h2 className="text-xl font-bold text-slate-900 mb-2">
                    {results.length > 0 ? 'No results match your filters' : 'No products found'}
                  </h2>
                  <p className="text-slate-400 mb-6 text-sm">
                    {results.length > 0
                      ? 'Try removing some filters.'
                      : `We couldn't find "${query}". Try a different search.`}
                  </p>
                  {results.length > 0
                    ? <button onClick={() => setFilters(DEFAULT_FILTERS)} className="btn-gradient px-8 py-2.5 rounded-xl text-sm">Clear Filters</button>
                    : <Link to="/" className="btn-gradient px-8 py-2.5 rounded-xl text-sm inline-block">New Search</Link>}
                </div>
              ) : (
                <div className="space-y-4">
                  {filtered.map((product) =>
                    view === 'table'
                      ? <ComparisonTable key={product.id} product={product} onTrackPrice={setAlert} />
                      : <ProductResult key={product.id} product={product} onTrackPrice={setAlert} />
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {alertProduct && <PriceAlertModal product={alertProduct} onClose={() => setAlert(null)} />}
    </div>
  );
}
