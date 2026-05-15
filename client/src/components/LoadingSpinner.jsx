export default function LoadingSpinner({ message = 'Searching across all stores...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <div className="relative w-16 h-16">
        <div className="absolute inset-0 border-4 border-blue-100 rounded-full" />
        <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
      <div className="text-center">
        <p className="text-gray-600 font-medium">{message}</p>
        <p className="text-gray-400 text-sm mt-1">Comparing prices from all major stores</p>
      </div>
      <div className="flex gap-2 mt-2">
        {['Amazon', 'Flipkart', 'Croma', 'Snapdeal'].map((store) => (
          <span key={store} className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
            {store}
          </span>
        ))}
      </div>
    </div>
  );
}
