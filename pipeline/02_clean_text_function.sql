-- 02 - Helper function used by the silver step.
-- Turns blank strings and the literal text 'null' (which the source export uses
-- for missing values) into real NULLs, and trims whitespace.
-- Run this by itself BEFORE 03_silver_deployment_reports.sql.

CREATE OR REPLACE FUNCTION workspace.americorps.clean_text(s STRING)
RETURNS STRING
RETURN CASE WHEN LOWER(TRIM(s)) IN ('', 'null') THEN NULL ELSE TRIM(s) END;
