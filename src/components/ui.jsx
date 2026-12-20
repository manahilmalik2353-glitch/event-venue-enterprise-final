export const money = (n) => `PKR ${Number(n || 0).toLocaleString()}`;

const GOOD = ["confirmed", "active", "paid", "received", "completed", "good", "returned", "available"];
const WARN = ["pending", "partial", "allocated", "needs repair", "low stock"];
const BAD = ["cancelled", "inactive", "overdue", "out of service", "fully booked", "failed"];

// Maps a status word to your existing badge classes.
export function Badge({ value }) {
  const v = String(value).toLowerCase();
  const cls = GOOD.includes(v) ? "badge-confirmed" : WARN.includes(v) ? "badge-pending" : BAD.includes(v) ? "badge-cancelled" : "badge-confirmed";
  return <span className={`badge ${cls}`}>{value}</span>;
}

// items: [{ label, value, icon, bg }]
export function StatCards({ items }) {
  if (!items?.length) return null;
  return (
    <div className="stats-grid" style={{ marginBottom: 0 }}>
      {items.map(({ label, value, icon: Icon, bg }) => (
        <div key={label} className="card stat-card">
          <div className="stat-icon" style={{ background: bg }}><Icon size={24} /></div>
          <div>
            <h3>{value}</h3>
            <p>{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

// items: [{ label, value }]
export function BarList({ items, format = (v) => v }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="bar-list">
      {items.map((i) => (
        <div className="bar-row" key={i.label}>
          <span>{i.label}</span>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${(i.value / max) * 100}%` }} /></div>
          <b>{format(i.value)}</b>
        </div>
      ))}
    </div>
  );
}