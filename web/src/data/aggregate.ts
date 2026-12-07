import type { Deployment, Filters, SummaryRow } from './types'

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

function matches(r: { year: number; state: string; campId: string }, f: Filters) {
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
