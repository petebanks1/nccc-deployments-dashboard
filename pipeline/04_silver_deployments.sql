-- 04 - Silver (deployments): one row per team deployment, latest report wins.
--
-- Input : workspace.americorps.silver_americorp_deployment_reports
-- Output: workspace.americorps.silver_americorp_deployments
--
-- Deployment key: project_number + camp_id + year + team.
-- Each deployment has many status reports; early reports can have missing dates
-- and different member counts, so the most recent report is used.
-- start_date is deliberately NOT part of the key (a null start date in an early
-- report would otherwise split one deployment into two).

CREATE OR REPLACE TABLE workspace.americorps.silver_americorp_deployments AS
SELECT * EXCEPT (rn) FROM (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY project_number, camp_id, year, team
    ORDER BY report_date DESC NULLS LAST) AS rn
  FROM workspace.americorps.silver_americorp_deployment_reports
) WHERE rn = 1;
