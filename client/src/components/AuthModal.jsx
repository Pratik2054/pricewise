import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { sendOtp, verifyOtp } from '../services/api';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:5001';

function GoogleButton() {
  return (
    <a href={`${SERVER_URL}/api/auth/google`}
      className="w-full flex items-center justify-center gap-2.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98]">
      <svg className="w-4 h-4" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
      </svg>
      Continue with Google
    </a>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-1">
      <div className="flex-1 h-px bg-slate-100" />
      <span className="text-xs text-slate-400 font-medium">or</span>
      <div className="flex-1 h-px bg-slate-100" />
    </div>
  );
}

export default function AuthModal({ onClose }) {
  const { login, signup } = useAuth();
  const [tab, setTab] = useState('login');

  // password auth state
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');

  // OTP state
  const [otpEmail, setOtpEmail]   = useState('');
  const [otpCode, setOtpCode]     = useState('');
  const [otpStep, setOtpStep]     = useState(1);
  const [otpPreview, setOtpPreview] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  function switchTab(t) { setTab(t); setError(''); setOtpStep(1); setOtpCode(''); }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      if (tab === 'login') await login(email, password);
      else await signup(name, email, password);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
    } finally { setLoading(false); }
  }

  async function handleOtpSend(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await sendOtp(otpEmail);
      if (res.preview) setOtpPreview(res.preview);
      setOtpStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send code');
    } finally { setLoading(false); }
  }

  async function handleOtpVerify(e) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const { token, user } = await verifyOtp(otpEmail, otpCode);
      localStorage.setItem('pw_token', token);
      localStorage.setItem('pw_user', JSON.stringify(user));
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired code');
    } finally { setLoading(false); }
  }

  const TABS = [
    { id: 'login',  label: 'Login' },
    { id: 'signup', label: 'Sign Up' },
    { id: 'otp',    label: 'OTP' },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(6px)' }}
        onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 32, scale: 0.96 }}
          transition={{ type: 'spring', damping: 24, stiffness: 300 }}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">

          {/* Header */}
          <div className="px-6 pt-6 pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <span className="font-black text-slate-900 dark:text-white">Price<span className="text-indigo-600">Wise</span></span>
              </div>
              <button onClick={onClose} className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-slate-400">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-100 dark:bg-slate-700 rounded-xl p-1 mb-4 gap-1">
              {TABS.map((t) => (
                <button key={t.id} onClick={() => switchTab(t.id)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${tab === t.id ? 'bg-white dark:bg-slate-600 text-indigo-700 dark:text-indigo-300 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Google button (not on OTP tab) */}
            {tab !== 'otp' && (
              <>
                <GoogleButton />
                <Divider />
              </>
            )}
          </div>

          {/* Password form (login/signup) */}
          {tab !== 'otp' && (
            <form onSubmit={handlePasswordSubmit} className="px-6 pb-6 space-y-3">
              {tab === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Full Name</label>
                  <input value={name} onChange={e => setName(e.target.value)} required
                    placeholder="Pratik Ingole"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                  placeholder="you@email.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
                  placeholder="Min. 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
              </div>

              {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-3.5 py-2.5"><p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p></div>}

              <button type="submit" disabled={loading}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60 transition-all"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                {loading ? 'Please wait…' : tab === 'login' ? 'Login' : 'Create Account'}
              </button>

              <p className="text-xs text-center text-slate-400 pt-1">
                {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button type="button" onClick={() => switchTab(tab === 'login' ? 'signup' : 'login')}
                  className="text-indigo-600 font-semibold hover:underline">
                  {tab === 'login' ? 'Sign up' : 'Login'}
                </button>
              </p>
            </form>
          )}

          {/* OTP form */}
          {tab === 'otp' && (
            <div className="px-6 pb-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                {otpStep === 1
                  ? 'We\'ll email you a 6-digit code. No password needed.'
                  : `Code sent to ${otpEmail}. Check your inbox (and spam).`}
              </p>

              {otpStep === 1 ? (
                <form onSubmit={handleOtpSend} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">Email</label>
                    <input type="email" value={otpEmail} onChange={e => setOtpEmail(e.target.value)} required
                      placeholder="you@email.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                  </div>
                  {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-3.5 py-2.5"><p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p></div>}
                  <button type="submit" disabled={loading}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                    {loading ? 'Sending…' : 'Send Code'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleOtpVerify} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5 uppercase tracking-wide">6-Digit Code</label>
                    <input value={otpCode} onChange={e => setOtpCode(e.target.value.replace(/\D/g, '').slice(0,6))} required
                      placeholder="123456" maxLength={6}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-xl font-bold text-center tracking-[0.3em] text-slate-900 dark:text-white outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" />
                  </div>
                  {otpPreview && (
                    <a href={otpPreview} target="_blank" rel="noreferrer"
                      className="block text-[11px] text-center text-indigo-500 hover:underline">
                      Preview test email ↗
                    </a>
                  )}
                  {error && <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 rounded-xl px-3.5 py-2.5"><p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p></div>}
                  <button type="submit" disabled={loading || otpCode.length < 6}
                    className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-60"
                    style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
                    {loading ? 'Verifying…' : 'Verify & Sign In'}
                  </button>
                  <button type="button" onClick={() => { setOtpStep(1); setError(''); }}
                    className="w-full text-xs text-slate-400 hover:text-slate-600 transition-colors">
                    ← Back
                  </button>
                </form>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
