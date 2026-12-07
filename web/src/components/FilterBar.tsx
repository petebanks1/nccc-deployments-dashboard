import type { CampusOption, Filters } from '../data/types'
import { stateName } from '../data/states'
import { yearLabel } from '../data/format'

interface Props {
  filters: Filters
  years: number[]
  states: string[]
  campuses: CampusOption[]
  onChange: (next: Filters) => void
}

const ALL = ''

export function FilterBar({ filters, years, states, campuses, onChange }: Props) {
  const isFiltered =
    filters.year !== null || filters.state !== null || filters.campId !== null

  return (
    <section className="filters" aria-labelledby="filters-heading">
      <h2 id="filters-heading" className="visually-hidden">Filters</h2>

      <div className="field">
        <label htmlFor="filter-year">Year</label>
        <select
          id="filter-year"
          value={filters.year ?? ALL}
          onChange={(e) =>
            onChange({ ...filters, year: e.target.value ? Number(e.target.value) : null })
          }
        >
          <option value={ALL}>All years</option>
          {years.map((y) => (
            <option key={y} value={y}>{yearLabel(y)}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-state">State or territory</label>
        <select
          id="filter-state"
          value={filters.state ?? ALL}
          onChange={(e) => onChange({ ...filters, state: e.target.value || null })}
        >
          <option value={ALL}>All states and territories</option>
          {states.map((s) => (
            <option key={s} value={s}>{stateName(s)}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="filter-campus">Campus</label>
        <select
          id="filter-campus"
          value={filters.campId ?? ALL}
          onChange={(e) => onChange({ ...filters, campId: e.target.value || null })}
        >
          <option value={ALL}>All campuses</option>
          {campuses.map((c) => (
            <option key={c.campId} value={c.campId}>{c.label}</option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="reset"
        onClick={() => onChange({ year: null, state: null, campId: null })}
        disabled={!isFiltered}
      >
        Reset filters
      </button>
    </section>
  )
}
