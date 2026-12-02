const STATUS_MAP = {
  waiting: { label: 'Waiting', className: 'badge badge-waiting' },
  called: { label: 'Now Serving', className: 'badge badge-called' },
  done: { label: 'Done', className: 'badge badge-done' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_MAP[status] || {
    label: status || 'Unknown',
    className: 'badge badge-done',
  };

  return (
    <span className={config.className}>
      <span className="badge-dot" aria-hidden="true" />
      {config.label}
    </span>
  );
}
