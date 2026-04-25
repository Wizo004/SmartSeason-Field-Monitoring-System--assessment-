// Coloured badges for field/update status & growth stage
const STATUS = {
  on_track:  { tone: 'success', label: 'On Track' },
  at_risk:   { tone: 'warning', label: 'At Risk' },
  delayed:   { tone: 'danger',  label: 'Delayed' },
  completed: { tone: 'secondary', label: 'Completed' },
}

const STAGE = {
  planted:   { tone: 'info',     label: 'Planted' },
  germinated:{ tone: 'primary',  label: 'Germinated' },
  vegetative:{ tone: 'success',  label: 'Vegetative' },
  flowering: { tone: 'warning',  label: 'Flowering' },
  harvested: { tone: 'secondary',label: 'Harvested' },
}

export function StatusBadge({ status }) {
  const s = STATUS[status] || { tone: 'light', label: status || '—' }
  return <span className={`badge bg-${s.tone}`}>{s.label}</span>
}

export function StageBadge({ stage }) {
  const s = STAGE[stage] || { tone: 'light', label: stage || '—' }
  return <span className={`badge bg-${s.tone}`}>{s.label}</span>
}
