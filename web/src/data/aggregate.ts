import type { Deployment, Filters, SummaryRow } from './types'
import type { MetricKey } from './metrics'

export interface Totals {
  teamDeployments: number
  /** null when no row in the selection has a value ("no data", not zero). */
  corpsMembers: number | null
  memberWeeks: number | null
  statesReached: number
  /** Deployments in the selection missing a team size / member-weeks value. */
  missingCorpsMembers: number
  missingMemberWeeks: number
}

export function matches(r: { year: number; state: string; campId: string }, f: Filters) {
  return (
    (f.year === null || r.year === f.year) &&
    (f.state === null || r.state === f.state) &&
    (f.campId === null || r.campId === f.campId)
  )
}

function sumOrNull(values: (number | null)[]): number | null {
  const present = values.filter((v): v is number => v !== null)
  return present.length === 0 ? null : present.reduce((a, b) => a + b, 0)
}

export function computeTotals(
  summary: SummaryRow[],
  deployments: Deployment[],
  filters: Filters,
): Totals {
  const rows = summary.filter((r) => matches(r, filters))
  const deps = deployments.filter((d) => matches(d, filters))
  return {
    teamDeployments: rows.reduce((s, r) => s + r.teamDeployments, 0),
    corpsMembers: sumOrNull(rows.map((r) => r.corpsMembers)),
    memberWeeks: sumOrNull(rows.map((r) => r.memberWeeks)),
    statesReached: new Set(
      rows.filter((r) => r.teamDeployments > 0).map((r) => r.state),
    ).size,
    missingCorpsMembers: deps.filter((d) => d.corpsMembers === null).length,
    missingMemberWeeks: deps.filter((d) => d.memberWeeks === null).length,
  }
}

export interface SponsorTotal {
  sponsorKey: string
  /** Most common display spelling for this sponsor_key. */
  name: string
  value: number
}

/**
 * Rank sponsors (by sponsor_key) on one metric within the filtered rows.
 * Rows with a missing value for the metric are left out, not counted as zero;
 * a sponsor with no values at all is not ranked.
 */
export function topSponsors(
  summary: SummaryRow[],
  filters: Filters,
  metric: MetricKey,
  limit: number,
): SponsorTotal[] {
  const totals = new Map<string, number>()
  const spellings = new Map<string, Map<string, number>>()
  for (const r of summary) {
    if (!matches(r, filters) || !r.sponsorKey) continue
    const v = r[metric]
    if (v === null) continue
    totals.set(r.sponsorKey, (totals.get(r.sponsorKey) ?? 0) + v)
    const names = spellings.get(r.sponsorKey) ?? new Map<string, number>()
    const name = r.sponsor ?? r.sponsorKey
    names.set(name, (names.get(name) ?? 0) + r.teamDeployments)
    spellings.set(r.sponsorKey, names)
  }
  return [...totals.entries()]
    .map(([sponsorKey, value]) => {
      const names = [...(spellings.get(sponsorKey) ?? new Map()).entries()]
      names.sort((a, b) => b[1] - a[1])
      return { sponsorKey, name: names[0]?.[0] ?? sponsorKey, value }
    })
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name))
    .slice(0, limit)
}

export interface YearTotal {
  year: number
  /** false when no summary rows exist for this year under the filters. */
  hasRows: boolean
  teamDeployments: number | null
  corpsMembers: number | null
  memberWeeks: number | null
}

/**
 * Totals per year for every year in [firstYear, lastYear], ignoring the year
 * filter. Years with no rows, and measures with no recorded values, are null
 * ("no data"), never zero.
 */
export function totalsByYear(
  summary: SummaryRow[],
  filters: Filters,
  firstYear: number,
  lastYear: number,
): YearTotal[] {
  const noYear: Filters = { ...filters, year: null }
  const rows = summary.filter((r) => matches(r, noYear))
  const result: YearTotal[] = []
  for (let year = firstYear; year <= lastYear; year++) {
    const ofYear = rows.filter((r) => r.year === year)
    const hasRows = ofYear.length > 0
    result.push({
      year,
      hasRows,
      teamDeployments: hasRows ? ofYear.reduce((s, r) => s + r.teamDeployments, 0) : null,
      corpsMembers: sumOrNull(ofYear.map((r) => r.corpsMembers)),
      memberWeeks: sumOrNull(ofYear.map((r) => r.memberWeeks)),
    })
  }
  return result
}
