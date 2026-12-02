export default function StatCard({ icon: Icon, label, value, subtitle, accent = 'blue' }) {
  return (
    <div className={`stat-card stat-${accent}`}>
      <div className="stat-header">
        <span className="stat-label">{label}</span>
        {Icon && (
          <span className="stat-icon" aria-hidden="true">
            <Icon size={18} />
          </span>
        )}
      </div>
      <div className="stat-value">{value}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </div>
  );
}
