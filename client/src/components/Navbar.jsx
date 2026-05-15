import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../context/ThemeContext';
import AuthModal from './AuthModal';
import ConfirmModal from './ConfirmModal';
import SearchAutocomplete from './SearchAutocomplete';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const { dark, toggle: toggleTheme } = useTheme();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setShowUserMenu(false); }, [location]);

  function handleSearch(e) {
    e?.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/results?q=${encodeURIComponent(query.trim())}`);
    }
  }

  function handleSelect(val) {
    navigate(`/results?q=${encodeURIComponent(val.trim())}`);
  }

  function handleLogout() {
    logout();
    setShowLogoutConfirm(false);
    setShowUserMenu(false);
    addToast('Logged out successfully', 'info');
  }

  const navBase = 'sticky top-0 z-50 transition-all duration-300';
  const navStyle = isHome && !scrolled
    ? `${navBase} bg-slate-900/90 backdrop-blur-md border-b border-white/10`
    : `${navBase} bg-white dark:bg-slate-900 shadow-sm border-b border-slate-200 dark:border-slate-800`;

  return (
    <>
      <nav className={navStyle}>
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-md group-hover:scale-105 transition-transform"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <span className={`text-xl font-black tracking-tight ${isHome && !scrolled ? 'text-white' : 'text-slate-900'}`}>
              Price<span className={isHome && !scrolled ? 'text-indigo-400' : 'text-indigo-600'}>Wise</span>
            </span>
          </Link>

          {/* Search with autocomplete */}
          {(!isHome || scrolled) && (
            <form onSubmit={handleSearch} className="flex-1 flex gap-2 max-w-xl">
              <div className="flex-1 flex items-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl px-3 py-2 transition-colors">
                <svg className="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <SearchAutocomplete
                  value={query}
                  onChange={setQuery}
                  onSelect={handleSelect}
                  placeholder="Search products…"
                  type="product"
                  className="flex-1"
                  inputClassName="w-full text-sm bg-transparent outline-none text-slate-800 placeholder-slate-400"
                />
              </div>
              <button type="submit" disabled={query.trim().length < 2}
                className="btn-gradient text-sm px-5 py-2 rounded-xl disabled:opacity-40">
                Search
              </button>
            </form>
          )}

          {/* Nav links */}
          <div className="ml-auto flex items-center gap-1 shrink-0">
            {[
              { to: '/flights', label: 'Flights', icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg> },
              { to: '/trains',  label: 'Trains',  icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><rect x="5" y="4" width="14" height="12" rx="2" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 8h8M8 11h8M9 16l-1.5 3M15 16l1.5 3" /></svg> },
            ].map((link) => (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                  isHome && !scrolled
                    ? 'text-white/70 hover:text-white hover:bg-white/10'
                    : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'
                }`}>
                {link.icon}{link.label}
              </Link>
            ))}
            <Link to="/saved"
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                isHome && !scrolled
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'
              }`}>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              Saved
            </Link>
            <Link to="/"
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ml-1 ${
                isHome && !scrolled
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'
              }`}>
              Home
            </Link>

            {/* Dark mode toggle */}
            <button onClick={toggleTheme} title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ml-1 ${
                isHome && !scrolled
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}>
              {dark
                ? <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" /></svg>
                : <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>
              }
            </button>

            {/* Auth */}
            {user ? (
              <div className="relative ml-1">
                <button onClick={() => setShowUserMenu(v => !v)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0"
                    style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                    {user.name[0].toUpperCase()}
                  </div>
                  <span className={`text-xs font-bold hidden sm:block ${isHome && !scrolled ? 'text-white' : 'text-slate-700'}`}>
                    {user.name.split(' ')[0]}
                  </span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-1 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-700">
                      <p className="text-xs font-black text-slate-800 dark:text-white truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    </div>
                    <Link to="/profile" className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      My Profile
                    </Link>
                    <Link to="/saved" className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
                      Saved Items
                    </Link>
                    <Link to="/history" className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 font-semibold">
                      <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      Search History
                    </Link>
                    <button onClick={() => { setShowUserMenu(false); setShowLogoutConfirm(true); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 font-semibold">
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={() => setShowAuth(true)}
                className="ml-1 text-xs font-bold px-3.5 py-1.5 rounded-xl text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                Login
              </button>
            )}
          </div>
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      {showLogoutConfirm && (
        <ConfirmModal
          title="Logout?"
          message="You will lose access to saved history and preferences on this device."
          confirmLabel="Logout"
          cancelLabel="Stay logged in"
          variant="danger"
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
    </>
  );
}
