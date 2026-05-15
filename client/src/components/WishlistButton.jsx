import { motion } from 'framer-motion';
import { useWishlist, makeItemKey } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';

export default function WishlistButton({ type, item, className = '' }) {
  const { isWishlisted, toggle } = useWishlist();
  const { addToast } = useToast();
  const key = makeItemKey(type, item);
  const saved = isWishlisted(key);

  async function handleClick(e) {
    e.stopPropagation();
    const added = await toggle(type, item);
    addToast(added ? '❤️ Saved to wishlist' : 'Removed from wishlist', added ? 'success' : 'info');
  }

  return (
    <motion.button
      whileHover={{ scale: 1.2 }}
      whileTap={{ scale: 0.85 }}
      onClick={handleClick}
      title={saved ? 'Remove from saved' : 'Save this'}
      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
        saved
          ? 'bg-red-50 text-red-500 dark:bg-red-900/30'
          : 'bg-slate-100 text-slate-400 hover:bg-red-50 hover:text-red-400 dark:bg-slate-700 dark:text-slate-400 dark:hover:bg-red-900/30'
      } ${className}`}>
      <svg className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    </motion.button>
  );
}
