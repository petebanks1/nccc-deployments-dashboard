const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const formatNumber = (n: number) => whole.format(n)

/**
 * 2026 is incomplete: the latest 2026 start_date in deployments.csv is
 * 2026-11-20, and a program year's deployments run well into the next
 * calendar year (2025 starts run Oct 2024 to Apr 2026).
 */
export const PARTIAL_YEAR = 2026

export const yearLabel = (y: number) =>
  y === PARTIAL_YEAR ? `${y} (partial)` : String(y)

export const LATEST_PARTIAL_START = '20 November 2026'
