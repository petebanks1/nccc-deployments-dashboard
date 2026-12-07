import type { Totals } from '../data/aggregate'
import { formatNumber } from '../data/format'
import { StatCard } from './StatCard'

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
        label="Team deployments"
        value={show(totals.teamDeployments)}
        definition="Count of team-level deployments, not number of projects."
      />
      <StatCard
        label="Corps members deployed"
        value={show(totals.corpsMembers)}
        definition="Sum of team sizes. A member on several teams is counted each time; not unique people."
        note={empty ? undefined : missingNote(totals.missingCorpsMembers, 'member count')}
      />
      <StatCard
        label="Member-weeks"
        value={show(totals.memberWeeks)}
        definition="Members × duration in weeks. An estimate."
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
