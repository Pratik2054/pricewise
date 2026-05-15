import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SUGGESTIONS = [
  'iPhone 15', 'Samsung Galaxy S23', 'MacBook Pro', 'Sony Headphones',
  'Nike Shoes', 'Samsung TV', 'AirPods Pro', 'HP Laptop',
];

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/results?q=${encodeURIComponent(query.trim())}`);
    }
  }

  function handleSuggestion(suggestion) {
    navigate(`/results?q=${encodeURIComponent(suggestion)}`);
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex shadow-lg rounded-xl overflow-hidden border-2 border-blue-100 focus-within:border-blue-500 transition-colors">
          <div className="flex items-center pl-4 text-gray-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for any product (e.g. iPhone 15, Sony Headphones...)"
            className="flex-1 px-4 py-4 text-lg outline-none bg-white placeholder-gray-400"
            autoFocus
          />
          <button
            type="submit"
            disabled={query.trim().length < 2}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-bold px-8 text-lg transition-colors"
          >
            Compare
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap gap-2 justify-center">
        <span className="text-sm text-gray-500">Popular:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => handleSuggestion(s)}
            className="text-sm bg-white hover:bg-blue-50 border border-gray-200 hover:border-blue-300 text-gray-600 hover:text-blue-600 px-3 py-1 rounded-full transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
