// Small KPI card used on dashboards
export default function StatCard({ icon = 'bar-chart', label, value, tone = 'primary' }) {
  return (
    <div className="card card-stat h-100">
      <div className="card-body d-flex align-items-center">
        <div className={`rounded-circle bg-${tone} bg-opacity-10 text-${tone} d-flex align-items-center justify-content-center me-3`}
             style={{ width: 48, height: 48 }}>
          <i className={`bi bi-${icon} fs-4`} />
        </div>
        <div>
          <div className="text-muted small">{label}</div>
          <div className="h4 mb-0">{value}</div>
        </div>
      </div>
    </div>
  )
}
