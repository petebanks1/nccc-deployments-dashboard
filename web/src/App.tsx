import { useEffect, useMemo, useState } from 'react'
import { Header } from './components/Header'
import { FilterBar } from './components/FilterBar'
import { SummaryCards } from './components/SummaryCards'
import { TopSponsors } from './components/TopSponsors'
import { DeploymentsByYear } from './components/DeploymentsByYear'
import { loadDashboardData } from './data/load'
import { computeTotals } from './data/aggregate'
import { stateName } from './data/states'
import { formatNumber, yearLabel } from './data/format'
import type { DashboardData, Filters } from './data/types'

type LoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; data: DashboardData }

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' })
  const [filters, setFilters] = useState<Filters>({ year: null, state: null, campId: null })

  useEffect(() => {
    loadDashboardData()
      .then((data) => setLoad({ status: 'ready', data }))
      .catch((err: unknown) =>
        setLoad({ status: 'error', message: err instanceof Error ? err.message : String(err) }),
      )
  }, [])

  const data = load.status === 'ready' ? load.data : null
  const totals = useMemo(
    () => (data ? computeTotals(data.summary, data.deployments, filters) : null),
    [data, filters],
  )

  const placeText = data
    ? [
        filters.state !== null ? stateName(filters.state) : 'all states and territories',
        filters.campId !== null
          ? data.campuses.find((c) => c.campId === filters.campId)?.label ?? 'selected campus'
          : 'all campuses',
      ].join(' · ')
    : ''

  const selectionText = data
    ? [
        filters.year !== null ? yearLabel(filters.year) : 'All years',
        filters.state !== null ? stateName(filters.state) : 'all states and territories',
        filters.campId !== null
          ? data.campuses.find((c) => c.campId === filters.campId)?.label ?? 'selected campus'
          : 'all campuses',
      ].join(' · ')
    : ''

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Header />
      <main id="main" className="container">
        {load.status === 'loading' && <p role="status">Loading data…</p>}
        {load.status === 'error' && (
          <p role="alert" className="error">Sorry, the data could not be loaded. {load.message}</p>
        )}
        {data && totals && (
          <>
            {data.reconciliationWarning && (
              <p role="alert" className="error">{data.reconciliationWarning}</p>
            )}
            <FilterBar
              filters={filters}
              years={data.years}
              states={data.states}
              campuses={data.campuses}
              onChange={setFilters}
            />
            <p className="selection" aria-live="polite">
              Showing: <strong>{selectionText}</strong>
              {totals.teamDeployments > 0 &&
                ` — ${formatNumber(totals.teamDeployments)} team deployments`}
            </p>
            {filters.year === 2026 && (
              <p className="callout">2026 may be a partial year; totals are not directly comparable to earlier years.</p>
            )}
            {totals.teamDeployments === 0 && (
              <p className="callout">No team deployments match this combination of filters.</p>
            )}
            <SummaryCards totals={totals} />
            <DeploymentsByYear
              summary={data.summary}
              filters={filters}
              years={data.years}
              selectionText={placeText}
            />
            <TopSponsors summary={data.summary} filters={filters} selectionText={selectionText} />
          </>
        )}
      </main>
      <footer className="container site-footer">
        <p>
          Source: AmeriCorps NCCC project data, data.americorps.gov. Deployment
          years 2019–2026, latest status report per team deployment.
        </p>
      </footer>
    </>
  )
}
