export default function LoadingSpinner({ size = 'md' }) {
  const s = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-12 w-12' : 'h-8 w-8';
  return (
    <div className={`animate-spin rounded-full border-2 border-gray-200 border-t-indigo-600 ${s}`} />
  );
}
