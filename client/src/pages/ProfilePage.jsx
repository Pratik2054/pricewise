import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateName, updatePassword } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, setUserFromToken, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [nameVal, setNameVal] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [savingName, setSavingName] = useState(false);

  const [curPwd, setCurPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/'); return; }
    getProfile().then(d => {
      setProfile(d.user);
      setNameVal(d.user.name);
    }).catch(() => {});
  }, [user]);

  async function saveName(e) {
    e.preventDefault();
    setSavingName(true);
    try {
      await updateName(nameVal);
      const token = localStorage.getItem('pw_token');
      setUserFromToken(token, { ...user, name: nameVal });
      setProfile(p => ({ ...p, name: nameVal }));
      setEditingName(false);
      addToast('Name updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update name', 'error');
    } finally { setSavingName(false); }
  }

  async function savePassword(e) {
    e.preventDefault();
    setSavingPwd(true);
    try {
      await updatePassword(curPwd, newPwd);
      setCurPwd(''); setNewPwd('');
      addToast('Password updated successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to update password', 'error');
    } finally { setSavingPwd(false); }
  }

  if (!user) return null;

  const memberSince = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 py-10 px-4">
      <div className="max-w-lg mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium p-6 dark:bg-slate-800 dark:border-slate-700 text-center">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-3 flex items-center justify-center text-2xl font-black text-white"
            style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' }}>
            {user.name[0].toUpperCase()}
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">{user.name}</h1>
          <p className="text-sm text-slate-400 mt-0.5">{user.email}</p>
          <p className="text-xs text-slate-400 mt-1">Member since {memberSince}</p>
          <div className="flex justify-center gap-3 mt-4">
            <button onClick={() => navigate('/saved')} className="text-xs font-bold px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition-colors">❤️ Saved Items</button>
            <button onClick={() => navigate('/history')} className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 transition-colors">🕘 History</button>
          </div>
        </motion.div>

        {/* Edit Name */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-premium p-5 dark:bg-slate-800 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-black text-slate-800 dark:text-white text-sm">Display Name</h2>
            {!editingName && (
              <button onClick={() => setEditingName(true)} className="text-xs text-indigo-600 font-bold hover:underline">Edit</button>
            )}
          </div>
          {editingName ? (
            <form onSubmit={saveName} className="flex gap-2">
              <input value={nameVal} onChange={e => setNameVal(e.target.value)} required
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 transition-colors" />
              <button type="submit" disabled={savingName} className="px-4 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
                {savingName ? '…' : 'Save'}
              </button>
              <button type="button" onClick={() => { setEditingName(false); setNameVal(profile?.name || user.name); }}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200">
                Cancel
              </button>
            </form>
          ) : (
            <p className="text-slate-700 dark:text-slate-300 font-semibold">{profile?.name || user.name}</p>
          )}
        </motion.div>

        {/* Change Password */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-premium p-5 dark:bg-slate-800 dark:border-slate-700">
          <h2 className="font-black text-slate-800 dark:text-white text-sm mb-4">
            {profile?.hasPassword ? 'Change Password' : 'Set Password'}
          </h2>
          <form onSubmit={savePassword} className="space-y-3">
            {profile?.hasPassword && (
              <div>
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1.5">Current Password</label>
                <input type={showPwd ? 'text' : 'password'} value={curPwd} onChange={e => setCurPwd(e.target.value)} required={!!profile?.hasPassword}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 transition-colors" />
              </div>
            )}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block mb-1.5">New Password</label>
              <input type={showPwd ? 'text' : 'password'} value={newPwd} onChange={e => setNewPwd(e.target.value)} required minLength={6}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-400 transition-colors" />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
              <input type="checkbox" checked={showPwd} onChange={e => setShowPwd(e.target.checked)} className="accent-indigo-600" />
              Show passwords
            </label>
            <button type="submit" disabled={savingPwd || newPwd.length < 6}
              className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
              {savingPwd ? 'Saving…' : 'Update Password'}
            </button>
          </form>
        </motion.div>

        {/* Logout */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <button onClick={() => { logout(); navigate('/'); }}
            className="w-full py-3 rounded-xl text-sm font-bold text-red-500 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
            Logout
          </button>
        </motion.div>
      </div>
    </div>
  );
}
