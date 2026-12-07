# Data pipeline

Databricks (Free Edition) pipeline that turns the AmeriCorps NCCC project export from
data.americorps.gov into the two CSV files the dashboard loads. Run the files in order.

## Data source

AmeriCorps NCCC project data from
[data.americorps.gov](https://data.americorps.gov/), downloaded on
**2026-12-05**.
Data Reference: https://data.americorps.gov/National-Service/AmeriCorps-NCCC-Deployments-New/yie5-ur4v/about_data


| File | Layer | What it does |
|---|---|---|
| `01_bronze_load.py` | Bronze | Loads the raw CSV export, all columns as text, into `bronze_americorp_deployments`. |
| `02_clean_text_function.sql` | Helper | Function that converts blanks and the text `null` to real NULLs. |
| `03_silver_deployment_reports.sql` | Silver | Cleans and types every status report; parses location into city, state, latitude, longitude; removes exact duplicates. |
| `04_silver_deployments.sql` | Silver | One row per team deployment (project + campus + year + team), keeping the latest report. |
| `05_gold_deployments.sql` | Gold | Scopes to 2019-2026 and adds `member_weeks`. Exported as `deployments.csv`. |
| `06_gold_service_summary.sql` | Gold | Pre-aggregated by year, state, campus, corps and sponsor. Exported as `service_summary.csv`. |
| `07_checks.sql` | Checks | Row counts per layer, reconciliation, and data-quality figures. |

## Design notes

- **Bronze preserves, silver cleans, gold answers questions.** Bronze is a faithful copy
  so any cleaning rule can be changed and the pipeline rebuilt without re-downloading.
- **`proj_nbr` is not unique.** The number is reused across campuses and years, and each
  deployment appears once per status report. The deployment key is
  `project_number + camp_id + year + team`; the latest report wins.
- **Two silver tables on purpose.** `silver_americorp_deployment_reports` keeps the full
  report history; `silver_americorp_deployments` is the current state used by gold.
- **Counts are team deployments, not projects, and members are not unique people.**
- **Year scope.** Source typos (for example years like 102 or 205) are excluded by the
  2019-2026 filter in the gold layer; silver is left complete.

## Exporting for the app

Run `SELECT * FROM workspace.americorps.gold_deployments;` and
`SELECT * FROM workspace.americorps.gold_service_summary;` in the SQL Editor and download
each result as CSV into `web/public/data/` as `deployments.csv` and `service_summary.csv`.
This is a snapshot; a production version would use a scheduled job and an API layer.
