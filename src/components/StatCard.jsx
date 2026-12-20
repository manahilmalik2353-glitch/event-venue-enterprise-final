import CountUp from './CountUp';

export default function StatCard({ title, end, prefix = '', suffix = '', decimals = 0, icon: Icon, color }) {
  return (
    <div className="card stat-card">
      <div className="stat-icon" style={{ background: color }}>
        <Icon size={26} />
      </div>
      <div>
        <h3>
          <CountUp end={end} prefix={prefix} suffix={suffix} decimals={decimals} />
        </h3>
        <p>{title}</p>
      </div>
    </div>
  );
}