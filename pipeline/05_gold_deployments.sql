-- 05 - Gold (detail): one row per team deployment, scoped and dashboard-ready.
--
-- Input : workspace.americorps.silver_americorp_deployments
-- Output: workspace.americorps.gold_deployments  -> exported as deployments.csv
--
-- Scope: deployment years 2019-2026. Rows with missing or invalid years
-- (typos in the source such as 102 or 205) and rows outside the window are excluded.
-- State uses the source state field, falling back to the state parsed from location.
-- Invalid member counts (<= 0) become NULL; member_weeks is members x weeks and is
-- NULL when the member count or dates are missing.

CREATE OR REPLACE TABLE workspace.americorps.gold_deployments AS
SELECT
  project_number, camp_id, year, team, corps, campus, sponsor,
  REGEXP_REPLACE(UPPER(TRIM(sponsor)), '\\s+', ' ')   AS sponsor_key,
  COALESCE(state_code, location_state, 'UNKNOWN')     AS state,
  location_city, latitude, longitude, start_date, end_date,
  CASE WHEN corps_member_count > 0
       THEN corps_member_count END                    AS corps_members,
  CASE WHEN corps_member_count > 0 AND end_date >= start_date
       THEN ROUND(corps_member_count
                  * DATEDIFF(end_date, start_date) / 7.0, 1)
       END                                            AS member_weeks
FROM workspace.americorps.silver_americorp_deployments
WHERE year BETWEEN 2019 AND 2026;
