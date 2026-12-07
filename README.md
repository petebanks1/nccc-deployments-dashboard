# AmeriCorps NCCC Deployments Dashboard

**Live site:** https://petebanks1.github.io/nccc-deployments-dashboard/

A static dashboard showing who AmeriCorps NCCC (National Civilian Community
Corps) serves, which campuses run the work, and where teams are deployed,
for deployment years 2019–2026. Filter by year, state or territory, and campus
to see summary totals, deployments by year, and the top sponsoring
organizations. Every chart has a "View as table" option.

> This is an independent prototype built with public data. It is not
> affiliated with or endorsed by AmeriCorps or any government agency.

## Data source

AmeriCorps NCCC project data from
[data.americorps.gov](https://data.americorps.gov/), downloaded on
**2026-12-05**.
Data Reference: https://data.americorps.gov/National-Service/AmeriCorps-NCCC-Deployments-New/yie5-ur4v/about_data

The processed files the app reads are in [`web/public/data/`](web/public/data/):

| File | Rows | Grain |
|---|---|---|
| `deployments.csv` | 2,870 | One row per team deployment (project + campus + year + team), using the latest status report |
| `service_summary.csv` | 2,085 | Deployments rolled up by year, state, campus, corps and sponsor |

A row is a **team deployment, not a project**: one project can host several
teams, and appears once per team. The two files reconcile exactly: 2,870 team
deployments, 23,060 corps members and 180,256 member-weeks in both, and the
app checks this every time it loads.

## Pipeline (Databricks)

The raw export was processed in Databricks using a medallion layout:

- **Bronze:** the raw data.americorps.gov export, loaded as-is.
- **Silver:** cleaned and typed. Years outside 2019–2026 or invalid were
  removed; state was taken from the source state field, or parsed from the
  location text when that field was blank; sponsor names were normalized
  into a `sponsor_key`; and each team deployment was reduced to its latest
  status report.
- **Gold:** the two CSVs above, exported for the front end.

The app itself has no backend: it loads the two CSVs in the browser with
PapaParse and aggregates them client-side.

## Data pipeline (Databricks)

The AmeriCorps NCCC export was processed in Databricks Free Edition using a bronze, silver, gold pattern. The SQL is in [`pipeline/`](pipeline/).

**1. Import.** The raw CSV was uploaded to a volume and loaded as a bronze table with every column kept as text, so nothing is lost or reinterpreted at the first step.

![Databricks notebook loading the AmeriCorps CSV export into a bronze table](docs/screenshots/01-databricks-csv-import.png)

**2. Catalog.** Bronze, silver, and gold tables live in one schema. There are two silver tables: one holds every cleaned status report, and the other keeps the latest report for each team deployment.

![Databricks catalog showing the bronze, silver, and gold tables](docs/screenshots/02-databricks-catalog.png)

**3. Silver.** Types are cast, the text "null" is converted to real nulls, and the repeated status reports are reduced to one row per deployment.

![SQL creating the silver table with type casts and cleaning rules](docs/screenshots/03-databricks-silver-table-creation.png)

**4. Gold.** Deployment-level and summary tables are built for the dashboard, and their totals are reconciled against each other.

![SQL creating the gold tables used by the dashboard](docs/screenshots/04-databricks-gold-table-creation.png)

## Metric definitions

- **Team deployments:** one team assigned to one project in one year. Not
  the number of projects.
- **Corps members deployed:** the sum of team sizes. A member who served on
  several teams is counted each time, so this is **not** a count of unique
  people.
- **Member-weeks:** members × duration in weeks. An estimate; blank when the
  end date or member count is missing.
- **States & territories reached:** the number of distinct states, DC and
  territories with at least one team deployment in the current selection.

Missing values are treated as missing, not zero: totals leave them out, and
the dashboard shows "No data" where nothing is recorded.

## Known data limitations

- **Year range:** limited to 2019–2026. 97 rows with invalid or out-of-range
  years were removed (from 2,967 to 2,870).
- **2026 is a partial year.** The latest 2026 start date is 20 November 2026,
  and a program year's deployments continue into the following calendar
  year. It is marked "partial" (hatched) on the trend chart.
- **Missing values:** 16 member counts, 39 member-weeks values (20 of them in
  2025), 1 coordinate pair, 3 start dates and 17 end dates. In the CSVs,
  missing values are written as the text `null`.
- **Sponsor names are free text.** The same organization can appear under
  several spellings, especially FEMA regional offices (e.g. "FEMA-Region
  IV-Atlanta" and "Federal Emergency Management Agency (FEMA) - Region 4").
  Sponsor rankings are by `sponsor_key` as published, without further
  merging.
- **Campus names vary for the same campus** (e.g. "Pacific Trad" and "Pacific
  Region - Sacramento, CA" both have `camp_id` 1). The dashboard groups
  campuses by `camp_id` and shows the most common name.
- **`corps` has gaps and mislabels:** 34 rows are blank, "Forest" and "Forest
  Corps" both appear, and 3 rows have the campus and corps values swapped.
- **State** comes from the source state field, falling back to the state
  parsed from the location text.
- **At least one implausible date:** a 2022 deployment has a start date of
  2011-03-02.

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
cd web
npm install
npm run dev
```

Then open the URL it prints. Because the app is built for a subpath, this is
http://localhost:5173/nccc-deployments-dashboard/.

Other commands, run in `web/`:

| Command | What it does |
|---|---|
| `npm run build` | Type-check and build to `web/dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

## Deployment

Pushing to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which builds `web/` and publishes `web/dist` to GitHub Pages. In the
repository's **Settings → Pages**, set **Source** to **GitHub Actions**.

## Stack

Vite, React and TypeScript; Recharts for charts; PapaParse for CSV loading.
