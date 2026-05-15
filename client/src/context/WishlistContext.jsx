import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getWishlist, addToWishlist, removeFromWishlist } from '../services/api';

const WishlistCtx = createContext(null);
const LOCAL_KEY = 'pw_wishlist';

function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]'); } catch { return []; } }
function writeLocal(items) { localStorage.setItem(LOCAL_KEY, JSON.stringify(items)); }

// Derive a stable key from an item so we can track uniqueness
export function makeItemKey(type, item) {
  if (type === 'flight') return `flight-${item.airline || ''}-${item.from?.code || ''}-${item.to?.code || ''}-${item.price || ''}`;
  if (type === 'bus')    return `bus-${item.operator || ''}-${item.from?.city || ''}-${item.to?.city || ''}`;
  if (type === 'train')  return `train-${item.trainNumber || ''}-${item.from?.code || ''}-${item.to?.code || ''}`;
  if (type === 'hotel')  return `hotel-${item.id || item.name || ''}`;
  if (type === 'cab')    return `cab-${item.id || ''}`;
  return `product-${(item.name || '').toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 60)}`;
}

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);   // [{ type, item_key, item_data, created_at }]

  useEffect(() => {
    if (user) {
      getWishlist().then(d => setItems(d.items || [])).catch(() => setItems([]));
    } else {
      setItems(readLocal());
    }
  }, [user]);

  const isWishlisted = useCallback((key) => items.some(i => i.item_key === key), [items]);

  const toggle = useCallback(async (type, itemData) => {
    const key = makeItemKey(type, itemData);
    const already = items.some(i => i.item_key === key);
    if (already) {
      if (user) await removeFromWishlist(key).catch(() => {});
      const next = items.filter(i => i.item_key !== key);
      setItems(next);
      if (!user) writeLocal(next);
      return false;
    } else {
      const entry = { type, item_key: key, item_data: itemData, created_at: new Date().toISOString() };
      if (user) await addToWishlist(type, key, itemData).catch(() => {});
      const next = [entry, ...items];
      setItems(next);
      if (!user) writeLocal(next);
      return true;
    }
  }, [items, user]);

  return (
    <WishlistCtx.Provider value={{ items, isWishlisted, toggle }}>
      {children}
    </WishlistCtx.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistCtx);
}
