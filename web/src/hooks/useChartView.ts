import { useState } from 'react'
import type { MetricKey } from '../data/metrics'

/** Shared per-chart view state: which measure is shown, and chart vs table. */
export function useChartView(defaultMetric: MetricKey) {
  const [metric, setMetric] = useState<MetricKey>(defaultMetric)
  const [asTable, setAsTable] = useState(false)
  return { metric, setMetric, asTable, setAsTable }
}

export type ChartView = ReturnType<typeof useChartView>
