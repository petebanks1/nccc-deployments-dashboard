-- 07 - Validation queries. Run after the pipeline and record the results in the README.

-- Row counts at each layer (every difference should be explainable).
SELECT
  (SELECT COUNT(*) FROM workspace.americorps.bronze_americorp_deployments)         AS bronze_rows,
  (SELECT COUNT(*) FROM workspace.americorps.silver_americorp_deployment_reports)  AS silver_report_rows,
  (SELECT COUNT(*) FROM workspace.americorps.silver_americorp_deployments)         AS silver_deployment_rows,
  (SELECT COUNT(*) FROM workspace.americorps.gold_deployments)                     AS gold_deployment_rows;

-- Detail vs. summary must reconcile (rows and members).
SELECT
  (SELECT COUNT(*) FROM workspace.americorps.gold_deployments)                    AS detail_rows,
  (SELECT SUM(team_deployments) FROM workspace.americorps.gold_service_summary)   AS summary_total,
  (SELECT SUM(corps_members) FROM workspace.americorps.gold_deployments)          AS detail_members,
  (SELECT SUM(corps_members) FROM workspace.americorps.gold_service_summary)      AS summary_members;

-- Data-quality figures for the Methods page.
SELECT
  COUNT(*)                                        AS deployments,
  COUNT_IF(state = 'UNKNOWN')                     AS unknown_state,
  COUNT_IF(corps_members IS NULL)                 AS missing_members,
  COUNT_IF(member_weeks IS NULL)                  AS missing_member_weeks,
  COUNT_IF(latitude IS NULL)                      AS missing_coordinates,
  MIN(year) AS first_year, MAX(year) AS last_year
FROM workspace.americorps.gold_deployments;

-- Totals by year (compare with the dashboard's by-year chart).
SELECT year,
       COUNT(*)                    AS team_deployments,
       SUM(corps_members)          AS corps_members,
       ROUND(SUM(member_weeks), 1) AS member_weeks,
       MAX(start_date)             AS latest_start
FROM workspace.americorps.gold_deployments
GROUP BY year ORDER BY year;
