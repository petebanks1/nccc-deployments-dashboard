import Papa from 'papaparse'
import type { CampusOption, DashboardData, Deployment, SummaryRow } from './types'

type RawRow = Record<string, string | undefined>

/** The source files write missing values as the literal text "null". */
function text(v: string | undefined): string | null {
  if (v === undefined) return null
  const t = v.trim()
  if (t === '' || t.toLowerCase() === 'null') return null
  return t
}

function num(v: string | undefined): number | null {
  const t = text(v)
  if (t === null) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

async function fetchCsv(file: string): Promise<RawRow[]> {
  const res = await fetch(`${import.meta.env.BASE_URL}data/${file}`)
  if (!res.ok) throw new Error(`Could not load ${file} (HTTP ${res.status})`)
  const parsed = Papa.parse<RawRow>(await res.text(), {
    header: true,
    skipEmptyLines: true,
  })
  if (parsed.errors.length > 0) {
    throw new Error(`Could not parse ${file}: ${parsed.errors[0].message}`)
  }
  return parsed.data
}

/**
 * Campus labels vary for the same camp_id (e.g. "Pacific Trad" vs
 * "Pacific Region - Sacramento, CA"). Use the most common label per camp_id.
 */
function canonicalCampusNames(rows: RawRow[]): Map<string, string> {
  const counts = new Map<string, Map<string, number>>()
  for (const r of rows) {
    const id = text(r.camp_id)
    const name = text(r.campus)
    if (!id || !name) continue
    const byName = counts.get(id) ?? new Map<string, number>()
    byName.set(name, (byName.get(name) ?? 0) + 1)
    counts.set(id, byName)
  }
  const result = new Map<string, string>()
  for (const [id, byName] of counts) {
    const [best] = [...byName.entries()].sort((a, b) => b[1] - a[1])[0]
    result.set(id, best)
  }
  return result
}

export async function loadDashboardData(): Promise<DashboardData> {
  const [rawDeployments, rawSummary] = await Promise.all([
    fetchCsv('deployments.csv'),
    fetchCsv('service_summary.csv'),
  ])

  const campusNames = canonicalCampusNames(rawDeployments)
  const campusFor = (r: RawRow) => {
    const id = text(r.camp_id) ?? ''
    return campusNames.get(id) ?? text(r.campus) ?? `Campus ${id}`
  }

  const deployments: Deployment[] = rawDeployments.map((r) => ({
    projectNumber: text(r.project_number) ?? '',
    campId: text(r.camp_id) ?? '',
    year: num(r.year) ?? NaN,
    team: text(r.team) ?? '',
    corps: text(r.corps),
    campus: campusFor(r),
    sponsor: text(r.sponsor),
    state: text(r.state) ?? '',
    city: text(r.location_city),
    latitude: num(r.latitude),
    longitude: num(r.longitude),
    startDate: text(r.start_date),
    endDate: text(r.end_date),
    corpsMembers: num(r.corps_members),
    memberWeeks: num(r.member_weeks),
  }))

  const summary: SummaryRow[] = rawSummary.map((r) => ({
    year: num(r.year) ?? NaN,
    state: text(r.state) ?? '',
    campId: text(r.camp_id) ?? '',
    campus: campusFor(r),
    corps: text(r.corps),
    sponsorKey: text(r.sponsor_key),
    sponsor: text(r.sponsor),
    teamDeployments: num(r.team_deployments) ?? 0,
    corpsMembers: num(r.corps_members),
    memberWeeks: num(r.member_weeks),
  }))

  const years = [...new Set(summary.map((r) => r.year))]
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
  const states = [...new Set(summary.map((r) => r.state))].filter(Boolean).sort()
  const campuses: CampusOption[] = [...campusNames.entries()]
    .map(([campId, label]) => ({ campId, label }))
    .sort((a, b) => a.label.localeCompare(b.label))

  const summaryTotal = summary.reduce((s, r) => s + r.teamDeployments, 0)
  const reconciliationWarning =
    summaryTotal === deployments.length
      ? null
      : `Data check: service_summary.csv totals ${summaryTotal} team deployments, ` +
        `but deployments.csv has ${deployments.length} rows.`

  return { deployments, summary, years, states, campuses, reconciliationWarning }
}
