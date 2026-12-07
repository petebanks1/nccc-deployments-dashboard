import type { SponsorTotal } from '../data/aggregate'
import { formatNumber } from '../data/format'

interface Props {
  rows: SponsorTotal[]
  metricLabel: string
  caption: string
}

export function SponsorTable({ rows, metricLabel, caption }: Props) {
  return (
    <div className="table-wrap">
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Rank</th>
            <th scope="col">Sponsor</th>
            <th scope="col" className="num">{metricLabel}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.sponsorKey}>
              <td className="num">{i + 1}</td>
              <th scope="row">{r.name}</th>
              <td className="num">{formatNumber(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
