import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SponsorTotal } from '../data/aggregate'
import { formatNumber } from '../data/format'

const BAR_COLOR = '#0b3d6e' // brand navy: 11:1 against the white surface
const MAX_LABEL = 36
const LABEL_WIDTH = 290

/** Axis label only: shorten the long agency name so FEMA offices stay distinguishable. */
const shorten = (s: string) =>
  s.replace(/^Federal Emergency Management Agency \(FEMA\)/i, 'FEMA')
const truncate = (s: string) => {
  const t = shorten(s)
  return t.length > MAX_LABEL ? `${t.slice(0, MAX_LABEL - 1)}…` : t
}

interface TickProps {
  x?: number | string
  y?: number | string
  payload?: { value: string }
}

/** Single-line sponsor label; full name in a native tooltip when shortened. */
function SponsorTick({ x = 0, y = 0, payload }: TickProps) {
  const name = payload?.value ?? ''
  return (
    <text x={Number(x) - 6} y={Number(y)} dy="0.35em" textAnchor="end" fill="#1b1f24" fontSize={13}>
      {truncate(name) !== name && <title>{name}</title>}
      {truncate(name)}
    </text>
  )
}

interface Props {
  rows: SponsorTotal[]
  metricLabel: string
}

interface TipProps {
  active?: boolean
  payload?: { payload: SponsorTotal }[]
}

function SponsorTooltip({ active, payload, metricLabel }: TipProps & { metricLabel: string }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="chart-tooltip">
      <p className="tip-name">{d.name}</p>
      <p>{metricLabel}: <strong>{formatNumber(d.value)}</strong></p>
    </div>
  )
}

export function SponsorBarChart({ rows, metricLabel }: Props) {
  const height = rows.length * 34 + 48
  return (
    <div className="chart-scroll">
      <div style={{ minWidth: 560, height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 4, right: 56, bottom: 4, left: 8 }}
            barCategoryGap={8}
          >
            <CartesianGrid horizontal={false} stroke="#e3e6ea" />
            <XAxis
              type="number"
              tickFormatter={formatNumber}
              tick={{ fill: '#4a5360', fontSize: 12 }}
              axisLine={{ stroke: '#6b7480' }}
              tickLine={false}
              orientation="top"
            />
            <YAxis
              type="category"
              dataKey="name"
              width={LABEL_WIDTH}
              tick={<SponsorTick />}
              axisLine={{ stroke: '#6b7480' }}
              tickLine={false}
              interval={0}
            />
            <Tooltip
              content={<SponsorTooltip metricLabel={metricLabel} />}
              cursor={{ fill: 'rgba(11, 61, 110, 0.08)' }}
            />
            <Bar
              dataKey="value"
              name={metricLabel}
              fill={BAR_COLOR}
              barSize={20}
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
            >
              <LabelList
                dataKey="value"
                position="right"
                formatter={(v) => formatNumber(Number(v))}
                fill="#1b1f24"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
