# AmeriCorps NCCC Dashboard (interview prototype)

## Purpose
A static React dashboard showing who AmeriCorps NCCC serves, which campuses run
the work, and where teams are deployed. Public data only. This is a prototype
for a consulting-firm interview; the firm works with the Dept. of Education
and AmeriCorps, so the tone should be clear, professional and accessible.

## Stack
Vite + React + TypeScript, Recharts for charts, PapaParse for CSV loading.
No backend. No API keys or secrets in front-end code. Static build deployed
to a free static host.

## Data (in web/public/data/)
Source: AmeriCorps NCCC project data from data.americorps.gov, processed in
Databricks (bronze -> silver -> gold). Scope: deployment years 2019-2026.
Grain note: one row = one team deployment (project + campus + year + team),
using the latest status report. It is NOT one row per project.

### deployments.csv (about 2,870 rows, one per team deployment)
project_number, camp_id, year, team, corps, campus, sponsor, sponsor_key,
state (2-letter code), location_city, latitude, longitude, start_date,
end_date, corps_members, member_weeks

### service_summary.csv (pre-aggregated; slice by any filter combination)
A summary of deployments rolled up by year, state, campus, corps and sponsor.
Columns: year, state, camp_id, campus, corps, sponsor_key, sponsor,
team_deployments, corps_members, member_weeks

Verify the actual headers and date formats when loading; treat empty values as
missing, not zero. The totals in service_summary.csv should equal the totals in
deployments.csv (2,870 team deployments).

## Metric definitions (show these in the UI)
- Team deployments: count of team-level deployments (not number of projects).
- Corps members deployed: sum of team sizes. NOT unique people.
- Member-weeks: members x duration in weeks. An estimate; blank when end date
  or member count is missing.

## Known data notes (for the Methods page)
- Years limited to 2019-2026; rows with invalid or out-of-range years excluded
  (97 rows removed from the earlier 2,967).
- Missing: 16 member counts, 39 member-weeks, 1 coordinate pair.
- 2026 may be a partial year: label it "partial" on trend charts.
- Sponsor names are free text; the same organization may appear under
  variant spellings.
- State comes from the source state field, falling back to the state parsed
  from the location text.

## Rules
- Accessibility is required: keyboard navigation, visible focus, color
  contrast (WCAG AA), alt text/ARIA labels on charts, don't rely on color alone.
- One feature per commit. Run the build and lint before committing.
- Don't invent data. Show "no data" states instead of zeros.
- Keep components small; put data loading and aggregation in separate modules.
