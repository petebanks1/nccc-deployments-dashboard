import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatNumber } from '../data/format'

export interface YearPoint {
  year: number
  value: number | null
  selected: boolean
  muted: boolean
  partial: boolean
}

// Both shades clear 3:1 against white and against each other (WCAG 1.4.11).
const STRONG = '#0b3d6e' // 11.0:1 on white
const MUTED = '#7391b2' // 3.3:1 on white, 3.4:1 against STRONG
const TEXT = '#1b1f24'
const MUTED_TEXT = '#4a5360'

interface Datum extends YearPoint {
  plot: number
  label: string
  /** Bar-top label; empty for no-data years (labelled from the axis instead). */
  valueLabel: string
}

interface TickProps {
  x?: number | string
  y?: number | string
  payload?: { value: number }
  points: Map<number, YearPoint>
}

/** Year label; second line says "Partial" / "Selected" so state never relies on color. */
function YearTick({ x = 0, y = 0, payload, points }: TickProps) {
  const p = payload ? points.get(payload.value) : undefined
  const notes = [p?.partial && 'Partial', p?.selected && 'Selected'].filter(Boolean).join(' · ')
  return (
    <g transform={`translate(${Number(x)},${Number(y)})`}>
      {p?.value === null && (
        // Recharts does not label zero-height bars, so mark "no data" from the axis.
        <text dy="-1.1em" textAnchor="middle" fill={MUTED_TEXT} fontSize={12} fontStyle="italic">
          No data
        </text>
      )}
      <text dy="1em" textAnchor="middle" fill={TEXT} fontSize={13} fontWeight={p?.selected ? 700 : 400}>
        {payload?.value}
      </text>
      {notes && (
        <text dy="2.3em" textAnchor="middle" fill={MUTED_TEXT} fontSize={11} fontWeight={p?.selected ? 700 : 400}>
          {notes}
        </text>
      )}
    </g>
  )
}

interface TipProps {
  active?: boolean
  payload?: { payload: Datum }[]
  metricLabel: string
}

function YearTooltip({ active, payload, metricLabel }: TipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="chart-tooltip">
      <p className="tip-name">
        {d.year}
        {d.partial && ' (partial year)'}
      </p>
      <p>
        {metricLabel}: <strong>{d.label}</strong>
      </p>
    </div>
  )
}

function fillFor(d: Datum) {
  if (d.value === null) return 'transparent'
  if (d.partial) return d.muted ? 'url(#hatch-muted)' : 'url(#hatch-strong)'
  return d.muted ? MUTED : STRONG
}

interface Props {
  points: YearPoint[]
  metricLabel: string
}

export function YearColumnChart({ points, metricLabel }: Props) {
  const data: Datum[] = points.map((p) => ({
    ...p,
    plot: p.value ?? 0,
    label: p.value === null ? 'No data' : formatNumber(p.value),
    valueLabel: p.value === null ? '' : formatNumber(p.value),
  }))
  const byYear = new Map(points.map((p) => [p.year, p]))

  return (
    <div className="chart-scroll">
      <div style={{ minWidth: 480, height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 24, right: 8, bottom: 8, left: 8 }} barCategoryGap="20%">
            <defs>
              {[
                ['hatch-strong', STRONG],
                ['hatch-muted', MUTED],
              ].map(([id, color]) => (
                <pattern key={id} id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="6" height="6" fill="#ffffff" />
                  <rect width="3" height="6" fill={color} />
                </pattern>
              ))}
            </defs>
            <CartesianGrid vertical={false} stroke="#e3e6ea" />
            <XAxis
              dataKey="year"
              interval={0}
              height={44}
              tick={<YearTick points={byYear} />}
              axisLine={{ stroke: '#6b7480' }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatNumber}
              tick={{ fill: MUTED_TEXT, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={56}
            />
            <Tooltip content={<YearTooltip metricLabel={metricLabel} />} cursor={{ fill: 'rgba(11, 61, 110, 0.08)' }} />
            <Bar dataKey="plot" name={metricLabel} maxBarSize={48} radius={[4, 4, 0, 0]} isAnimationActive={false}>
              {data.map((d) => (
                <Cell
                  key={d.year}
                  fill={fillFor(d)}
                  stroke={d.partial && d.value !== null ? (d.muted ? MUTED : STRONG) : undefined}
                  strokeWidth={d.partial ? 1.5 : 0}
                />
              ))}
              <LabelList dataKey="valueLabel" position="top" fill={TEXT} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

