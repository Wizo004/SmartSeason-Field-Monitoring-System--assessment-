// Friendly placeholder for empty lists
export default function EmptyState({ icon = 'inbox', title, message, children }) {
  return (
    <div className="text-center py-5">
      <i className={`bi bi-${icon} display-4 text-muted`} />
      <h2 className="h5 mt-3">{title}</h2>
      {message && <p className="text-muted">{message}</p>}
      {children}
    </div>
  )
}
