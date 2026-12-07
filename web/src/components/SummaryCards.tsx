import type { Totals } from '../data/aggregate'
import { formatNumber } from '../data/format'
import { StatCard } from './StatCard'
import { METRICS } from '../data/metrics'

const missingNote = (n: number, what: string) =>
  n > 0
    ? `${formatNumber(n)} team deployment${n === 1 ? '' : 's'} in this selection ${n === 1 ? 'has' : 'have'} no ${what}; excluded from the total.`
    : undefined

export function SummaryCards({ totals }: { totals: Totals }) {
  const empty = totals.teamDeployments === 0
  const show = (n: number | null) => (empty || n === null ? null : formatNumber(n))

  return (
    <section className="cards" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="visually-hidden">Summary</h2>
      <StatCard
        label={METRICS.teamDeployments.label}
        value={show(totals.teamDeployments)}
        definition={METRICS.teamDeployments.definition}
      />
      <StatCard
        label={METRICS.corpsMembers.label}
        value={show(totals.corpsMembers)}
        definition={METRICS.corpsMembers.definition}
        note={empty ? undefined : missingNote(totals.missingCorpsMembers, 'member count')}
      />
      <StatCard
        label={METRICS.memberWeeks.label}
        value={show(totals.memberWeeks)}
        definition={METRICS.memberWeeks.definition}
        note={empty ? undefined : missingNote(totals.missingMemberWeeks, 'member-weeks value')}
      />
      <StatCard
        label="States & territories reached"
        value={show(totals.statesReached)}
        definition="Distinct states, DC and territories with at least one team deployment."
      />
    </section>
  )
}
