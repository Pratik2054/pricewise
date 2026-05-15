import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getHistory, saveHistory, deleteHistoryItem, clearHistory } from '../services/api';

const HistoryContext = createContext(null);

const LOCAL_KEY = 'pw_local_history';
const MAX_LOCAL = 20;

function readLocal() {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; }
}
function writeLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, MAX_LOCAL)));
}

export function HistoryProvider({ children }) {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);

  // Load history whenever auth state changes
  useEffect(() => {
    if (user) {
      getHistory().then(d => setHistory(d.history || [])).catch(() => setHistory([]));
    } else {
      setHistory(readLocal());
    }
  }, [user]);

  const addEntry = useCallback(async (type, query) => {
    const entry = { id: Date.now(), type, query, created_at: new Date().toISOString() };
    if (user) {
      try {
        const { id } = await saveHistory(type, query);
        setHistory(prev => [{ ...entry, id }, ...prev].slice(0, 50));
      } catch { /* silent */ }
    } else {
      const updated = [entry, ...readLocal()].slice(0, MAX_LOCAL);
      writeLocal(updated);
      setHistory(updated);
    }
  }, [user]);

  const removeEntry = useCallback(async (id) => {
    if (user) {
      await deleteHistoryItem(id).catch(() => {});
    } else {
      writeLocal(readLocal().filter(e => e.id !== id));
    }
    setHistory(prev => prev.filter(e => e.id !== id));
  }, [user]);

  const clearAll = useCallback(async () => {
    if (user) {
      await clearHistory().catch(() => {});
    } else {
      writeLocal([]);
    }
    setHistory([]);
  }, [user]);

  return (
    <HistoryContext.Provider value={{ history, addEntry, removeEntry, clearAll }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  return useContext(HistoryContext);
}
