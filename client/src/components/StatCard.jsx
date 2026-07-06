export default function StatCard({ label, value, sub, variant = '' }) {
  const fmt = (v) => typeof v === 'number' ? v.toLocaleString() : v;
  return (
    <div className={`stat-card ${variant}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{fmt(value)}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
