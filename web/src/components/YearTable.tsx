import type { YearPoint } from './YearColumnChart'
import { formatNumber } from '../data/format'

interface Props {
  points: YearPoint[]
  metricLabel: string
  caption: string
}

export function YearTable({ points, metricLabel, caption }: Props) {
  return (
    <div className="table-wrap">
      <table>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col" className="num">{metricLabel}</th>
            <th scope="col">Note</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.year} className={p.selected ? 'row-selected' : undefined}>
              <th scope="row">{p.year}</th>
              <td className="num">{p.value === null ? 'No data' : formatNumber(p.value)}</td>
              <td>{[p.partial && 'Partial year', p.selected && 'Selected year'].filter(Boolean).join('; ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
