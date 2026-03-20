const MAP = {
  task:         { cls: 'b-info',    ico: '⚡' },
  approval:     { cls: 'b-warning', ico: '✋' },
  notification: { cls: 'b-violet',  ico: '🔔' },
  pending:      { cls: 'b-neutral', ico: '⏳' },
  running:      { cls: 'b-accent',  ico: '▶' },
  completed:    { cls: 'b-success', ico: '✓' },
  failed:       { cls: 'b-danger',  ico: '✕' },
  paused:       { cls: 'b-warning', ico: '⏸' },
  success:      { cls: 'b-success', ico: '✓' },
  skipped:      { cls: 'b-neutral', ico: '—' },
  active:       { cls: 'b-success', ico: '●' },
  inactive:     { cls: 'b-neutral', ico: '○' },
};

export default function Badge({ value }) {
  const key = String(value ?? '').toLowerCase();
  const { cls = 'b-neutral', ico } = MAP[key] ?? {};
  return (
    <span className={`badge ${cls}`}>
      {ico && <span>{ico}</span>}
      {value}
    </span>
  );
}
