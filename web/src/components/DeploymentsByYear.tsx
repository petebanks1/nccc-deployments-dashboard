import { useMemo } from 'react'
import { totalsByYear } from '../data/aggregate'
import { formatNumber, LATEST_PARTIAL_START, PARTIAL_YEAR } from '../data/format'
import { METRICS } from '../data/metrics'
import type { Filters, SummaryRow } from '../data/types'
import { useChartView } from '../hooks/useChartView'
import { ChartControls } from './ChartControls'
import { YearColumnChart, type YearPoint } from './YearColumnChart'
import { YearTable } from './YearTable'

interface Props {
  summary: SummaryRow[]
  filters: Filters
  years: number[]
  /** Describes the state and campus filters only (this chart ignores year). */
  selectionText: string
}

export function DeploymentsByYear({ summary, filters, years, selectionText }: Props) {
  const view = useChartView('teamDeployments')
  const { metric, asTable } = view
  const info = METRICS[metric]
  const firstYear = Math.min(...years)
  const lastYear = Math.max(...years)

  const points: YearPoint[] = useMemo(
    () =>
      totalsByYear(summary, filters, firstYear, lastYear).map((t) => ({
        year: t.year,
        value: t[metric],
        selected: filters.year === t.year,
        muted: filters.year !== null && filters.year !== t.year,
        partial: t.year === PARTIAL_YEAR,
      })),
    [summary, filters, firstYear, lastYear, metric],
  )

  const withData = points.filter((p): p is YearPoint & { value: number } => p.value !== null)
  const isEmpty = withData.length === 0
  const title = `Deployments by year: ${info.label.toLowerCase()}`
  const peak = withData.reduce<(typeof withData)[number] | null>(
    (best, p) => (best === null || p.value > best.value ? p : best),
    null,
  )
  const summaryText = isEmpty
    ? `No data for ${selectionText}.`
    : `Column chart of ${info.label.toLowerCase()} by year, ${firstYear} to ${lastYear}, for ${selectionText}. ` +
      `Highest: ${peak!.year} with ${formatNumber(peak!.value)}. ` +
      points.map((p) => `${p.year}: ${p.value === null ? 'no data' : formatNumber(p.value)}`).join('; ') +
      `. ${PARTIAL_YEAR} is a partial year.` +
      (filters.year !== null ? ` ${filters.year} is highlighted as the selected year.` : '')

  return (
    <section className="panel" aria-labelledby="by-year-heading">
      <div className="panel-head">
        <h2 id="by-year-heading">Deployments by year</h2>
        <ChartControls id="by-year" view={view} disabled={isEmpty} />
      </div>

      {isEmpty ? (
        <p className="empty-state" role="status">
          No data: nothing is recorded for {info.label.toLowerCase()} with these state and campus
          filters. Try widening the filters.
        </p>
      ) : (
        <figure className="chart-figure">
          {asTable ? (
            <YearTable points={points} metricLabel={info.label} caption={title} />
          ) : (
            <>
              <p className="visually-hidden">{summaryText}</p>
              <YearColumnChart points={points} metricLabel={info.label} />
            </>
          )}
          <figcaption className="chart-note">
            <strong>{info.label}:</strong> {info.definition}
            <br />
            Shows every year for the chosen state and campus; the year filter does not
            change the bars
            {filters.year !== null ? `, it highlights ${filters.year} (others are shown lighter)` : ''}.
            {' '}{PARTIAL_YEAR} is a <strong>partial year</strong> (hatched bar): the latest
            start date in the data is {LATEST_PARTIAL_START}, and deployments for a program
            year continue into the following year. Totals leave out deployments with a
            missing value; years with no records show “No data”.
          </figcaption>
        </figure>
      )}
    </section>
  )
}
