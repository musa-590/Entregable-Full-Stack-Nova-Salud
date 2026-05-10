export default function Alert({ children, variant = 'info' }) {
  const variants = {
    info: 'bg-blue-50 text-blue-700 border-blue-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    error: 'bg-red-50 text-red-700 border-red-200',
    success: 'bg-brand-50 text-brand-700 border-brand-200',
  };
  return (
    <div className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${variants[variant]}`}>
      {children}
    </div>
  );
}
