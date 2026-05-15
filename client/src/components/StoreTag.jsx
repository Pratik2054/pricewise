export default function StoreTag({ store, logo, color, size = 'sm' }) {
  const sizeClasses = size === 'lg'
    ? 'px-3 py-1.5 text-sm font-bold'
    : 'px-2 py-0.5 text-xs font-semibold';

  return (
    <span
      className={`inline-flex items-center rounded ${sizeClasses} text-white`}
      style={{ backgroundColor: color || '#6B7280' }}
      title={store}
    >
      {logo || store.slice(0, 3).toUpperCase()}
    </span>
  );
}
