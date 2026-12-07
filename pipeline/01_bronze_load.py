# Databricks notebook source
# 01 - Bronze: load the raw AmeriCorps NCCC export, unchanged.
#
# Input : CSV exported from data.americorps.gov, uploaded to a Unity Catalog volume
#         (workspace.americorps.raw). 
# Output: workspace.americorps.bronze_americorp_deployments
#
# Every column is loaded as text on purpose (no schema inference) so identifiers
# and codes keep leading zeros and nothing is silently reinterpreted. Column names
# are only normalized so Delta accepts them.

import re

path = "/Volumes/workspace/americorps/raw/AmeriCorps_NCCC_Deployments_New_20261205.csv" 

df = (spark.read
      .option("header", True)
      .option("multiLine", True)   # handles line breaks inside quoted text fields
      .option("escape", '"')
      .csv(path))

def clean(c):
    return re.sub(r"_+", "_", re.sub(r"[^0-9a-zA-Z]+", "_", c.strip())).strip("_").lower()

df = df.toDF(*[clean(c) for c in df.columns])

df.write.mode("overwrite").saveAsTable(
    "workspace.americorps.bronze_americorp_deployments")

display(spark.table("workspace.americorps.bronze_americorp_deployments").limit(10))
