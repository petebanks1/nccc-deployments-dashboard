import { useMemo, useState } from 'react'
import { topSponsors } from '../data/aggregate'
import { formatNumber } from '../data/format'
import { METRICS, type MetricKey } from '../data/metrics'
import type { Filters, SummaryRow } from '../data/types'
import { MetricToggle } from './MetricToggle'
import { SponsorBarChart } from './SponsorBarChart'
import { SponsorTable } from './SponsorTable'

const TOP_N = 15

interface Props {
  summary: SummaryRow[]
  filters: Filters
  selectionText: string
}

export function TopSponsors({ summary, filters, selectionText }: Props) {
  const [metric, setMetric] = useState<MetricKey>('corpsMembers')
  const [asTable, setAsTable] = useState(false)
  const info = METRICS[metric]
  const rows = useMemo(() => topSponsors(summary, filters, metric, TOP_N), [summary, filters, metric])

  const title = `Top ${TOP_N} sponsors by ${info.label.toLowerCase()}`
  const summaryText =
    rows.length === 0
      ? `No sponsor data for ${selectionText}.`
      : `${title}, ${selectionText}. Highest: ${rows[0].name}, ${formatNumber(rows[0].value)}. ` +
        `Showing ${rows.length} sponsor${rows.length === 1 ? '' : 's'}.`

  return (
    <section className="panel" aria-labelledby="sponsors-heading">
      <div className="panel-head">
        <h2 id="sponsors-heading">{title}</h2>
        <div className="panel-controls">
          <MetricToggle name="sponsor-metric" value={metric} onChange={setMetric} />
          <button
            type="button"
            className="toggle-button"
            aria-pressed={asTable}
            onClick={() => setAsTable((t) => !t)}
            disabled={rows.length === 0}
          >
            {asTable ? 'View as chart' : 'View as table'}
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="empty-state" role="status">
          No data: no sponsors have {info.label.toLowerCase()} recorded for this selection.
          Try widening the filters.
        </p>
      ) : (
        <figure className="chart-figure">
          {asTable ? (
            <SponsorTable rows={rows} metricLabel={info.label} caption={summaryText} />
          ) : (
            <>
              <p className="visually-hidden">{summaryText} Use “View as table” for every value.</p>
              <SponsorBarChart rows={rows} metricLabel={info.label} />
            </>
          )}
          <figcaption className="chart-note">
            <strong>{info.label}:</strong> {info.definition} Sponsors are grouped by
            standardized name (sponsor_key); the same organization may still appear
            under variant spellings, e.g. several FEMA regional office names.
            {rows.length < TOP_N && ` Only ${rows.length} sponsors match this selection.`}
          </figcaption>
        </figure>
      )}
    </section>
  )
}
