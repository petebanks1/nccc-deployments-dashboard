const whole = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const formatNumber = (n: number) => whole.format(n)

/** Data runs through 2026, which may be incomplete. */
export const PARTIAL_YEAR = 2026

export const yearLabel = (y: number) =>
  y === PARTIAL_YEAR ? `${y} (partial)` : String(y)
