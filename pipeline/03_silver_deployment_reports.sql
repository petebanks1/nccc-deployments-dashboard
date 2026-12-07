-- 03 - Silver (reports): one row per status report, cleaned and typed.
--
-- Input : workspace.americorps.bronze_americorp_deployments
-- Output: workspace.americorps.silver_americorp_deployment_reports
--
-- What this step does
--   * proj_nbr arrives as formatted text ("1,022"); commas are stripped before casting.
--   * 'null' text and blanks become real NULLs (clean_text).
--   * Numbers and dates are cast with TRY_ functions, so bad values become NULL
--     instead of failing the query.
--   * The location text (" Biloxi MS  (30.39438, -88.89639)") is parsed into
--     city, state and latitude/longitude.
--   * Exact duplicate rows are removed (SELECT DISTINCT).
--   * Rows without a project number are dropped.
--
-- Note: proj_nbr is NOT unique. The same number is reused across campuses and years,
-- and each deployment appears once per status report. Grain is handled in step 04.
-- Invalid years are NOT filtered here; the 2019-2026 scope is applied in the gold layer.

CREATE OR REPLACE TABLE workspace.americorps.silver_americorp_deployment_reports AS
WITH typed AS (
  SELECT
    TRY_CAST(REPLACE(TRIM(proj_nbr), ',', '') AS INT)               AS project_number,
    workspace.americorps.clean_text(camp_id)                        AS camp_id,
    TRY_CAST(workspace.americorps.clean_text(year) AS INT)          AS year,
    workspace.americorps.clean_text(campus)                         AS campus,
    workspace.americorps.clean_text(corps)                          AS corps,
    workspace.americorps.clean_text(team)                           AS team,
    TRY_CAST(workspace.americorps.clean_text(nbr_of_corps_members) AS INT) AS corps_member_count,
    TRY_TO_DATE(workspace.americorps.clean_text(start_date),  'MM/dd/yyyy') AS start_date,
    TRY_TO_DATE(workspace.americorps.clean_text(end_date),    'MM/dd/yyyy') AS end_date,
    TRY_TO_DATE(workspace.americorps.clean_text(report_date), 'MM/dd/yyyy') AS report_date,
    workspace.americorps.clean_text(sponsor)                        AS sponsor,
    workspace.americorps.clean_text(project_description)            AS project_description,
    workspace.americorps.clean_text(issue_area_code)                AS issue_area_code,
    UPPER(workspace.americorps.clean_text(disaster_type))           AS disaster_type,
    UPPER(workspace.americorps.clean_text(stabbr))                  AS state_code,
    LPAD(workspace.americorps.clean_text(cd), 2, '0')               AS congressional_district,
    workspace.americorps.clean_text(project_abstract)               AS project_abstract,
    LPAD(LEFT(workspace.americorps.clean_text(zip), 5), 5, '0')     AS zip,
    workspace.americorps.clean_text(
      regexp_extract(TRIM(location), '^(.*?)[ ]+([A-Z]{2})[ ]*[(]', 1)) AS location_city,
    workspace.americorps.clean_text(
      regexp_extract(TRIM(location), '^(.*?)[ ]+([A-Z]{2})[ ]*[(]', 2)) AS location_state,
    TRY_CAST(workspace.americorps.clean_text(
      regexp_extract(location, '[(]([-0-9.]+),[ ]*([-0-9.]+)[)]', 1)) AS DOUBLE) AS latitude,
    TRY_CAST(workspace.americorps.clean_text(
      regexp_extract(location, '[(]([-0-9.]+),[ ]*([-0-9.]+)[)]', 2)) AS DOUBLE) AS longitude
  FROM workspace.americorps.bronze_americorp_deployments
)
SELECT DISTINCT *,
  end_date < start_date           AS is_end_before_start,
  corps_member_count <= 0         AS is_member_count_invalid
FROM typed
WHERE project_number IS NOT NULL;
