interface Props {
  label: string
  /** null renders an explicit "No data" state instead of zero. */
  value: string | null
  definition: string
  note?: string
}

export function StatCard({ label, value, definition, note }: Props) {
  return (
    <article className="stat-card">
      <h3 className="stat-label">{label}</h3>
      {value === null ? (
        <p className="stat-value no-data">No data</p>
      ) : (
        <p className="stat-value">{value}</p>
      )}
      <p className="stat-definition">{definition}</p>
      {note && <p className="stat-note">{note}</p>}
    </article>
  )
}
