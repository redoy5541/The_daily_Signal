export default function Mock({ title, button, rows, color }: { title: string; button: string; rows: [string, string][]; color: string }) {
  return (
    <span className="window" aria-hidden="true">
      <span className="bar"><i /><i /><i /></span>
      <span className="mock-head" style={{ background: color }}>
        <strong>{title}</strong>
        <em>{button}</em>
      </span>
      <span className="mock-rows">
        {rows.map(([a, b]) => <span key={a}><b>{a}</b><b>{b}</b></span>)}
      </span>
    </span>
  );
}
