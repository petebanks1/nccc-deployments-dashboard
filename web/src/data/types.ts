/** One team deployment (project + campus + year + team), latest status report. */
export interface Deployment {
  projectNumber: string
  campId: string
  year: number
  team: string
  corps: string | null
  campus: string
  sponsor: string | null
  state: string
  city: string | null
  latitude: number | null
  longitude: number | null
  startDate: string | null
  endDate: string | null
  corpsMembers: number | null
  memberWeeks: number | null
}

/** Pre-aggregated row from service_summary.csv. */
export interface SummaryRow {
  year: number
  state: string
  campId: string
  campus: string
  corps: string | null
  sponsorKey: string | null
  sponsor: string | null
  teamDeployments: number
  corpsMembers: number | null
  memberWeeks: number | null
}

export interface CampusOption {
  campId: string
  label: string
}

export interface DashboardData {
  deployments: Deployment[]
  summary: SummaryRow[]
  years: number[]
  states: string[]
  campuses: CampusOption[]
  /** Set when the two files' team-deployment totals disagree. */
  reconciliationWarning: string | null
}

export interface Filters {
  year: number | null
  state: string | null
  campId: string | null
}
