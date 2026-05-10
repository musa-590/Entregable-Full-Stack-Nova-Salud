export default function Badge({ children, variant = 'ok' }) {
  const variants = {
    ok: 'badge-ok',
    low: 'badge-low',
    critical: 'badge-critical',
    expired: 'badge-expired',
  };
  return <span className={variants[variant]}>{children}</span>;
}
