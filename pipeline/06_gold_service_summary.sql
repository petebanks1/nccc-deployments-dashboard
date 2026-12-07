-- 06 - Gold (summary): pre-aggregated table for the dashboard.
--
-- Input : workspace.americorps.gold_deployments
-- Output: workspace.americorps.gold_service_summary  -> exported as service_summary.csv
--
-- Grain: year, state, campus ID, corps, sponsor. Campus names are rolled up with
-- MAX(campus) so each camp_id yields one row even if its name varies.
--
-- If your Databricks table is still named gold_service_cube, either rename it:
--   ALTER TABLE workspace.americorps.gold_service_cube
--   RENAME TO workspace.americorps.gold_service_summary;
-- or change the name below to match.

CREATE OR REPLACE TABLE workspace.americorps.gold_service_summary AS
SELECT
  year,
  state,
  camp_id,
  MAX(campus)                  AS campus,
  corps,
  sponsor_key,
  MAX(sponsor)                 AS sponsor,
  COUNT(*)                     AS team_deployments,
  SUM(corps_members)           AS corps_members,
  ROUND(SUM(member_weeks), 1)  AS member_weeks
FROM workspace.americorps.gold_deployments
GROUP BY year, state, camp_id, corps, sponsor_key;
