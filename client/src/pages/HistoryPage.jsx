import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import SearchHistoryPanel from '../components/SearchHistoryPanel';
import AuthModal from '../components/AuthModal';

export default function HistoryPage() {
  const { user } = useAuth();
  const [showAuth, setShowAuth] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="text-3xl">🕘</span>
          <div>
            <h1 className="text-2xl font-black text-slate-900">Search History</h1>
            <p className="text-sm text-slate-500">
              {user ? `Synced across all your devices` : 'Stored locally · Login to sync across devices'}
            </p>
          </div>
        </div>

        {!user && (
          <div className="card-premium p-5 mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="font-bold text-slate-800 text-sm mb-0.5">Login to save your searches across devices</p>
              <p className="text-xs text-slate-500">Your history is currently saved only in this browser</p>
            </div>
            <button onClick={() => setShowAuth(true)}
              className="shrink-0 text-sm font-bold px-4 py-2 rounded-xl text-white"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              Login
            </button>
          </div>
        )}

        <div className="card-premium p-5">
          <SearchHistoryPanel />
        </div>
      </div>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
