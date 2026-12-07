import { METRICS, METRIC_ORDER, type MetricKey } from '../data/metrics'

interface Props {
  name: string
  value: MetricKey
  onChange: (m: MetricKey) => void
}

/** Segmented control built on native radios, so arrow keys work. */
export function MetricToggle({ name, value, onChange }: Props) {
  return (
    <fieldset className="segmented">
      <legend>Measure</legend>
      <div className="segmented-options">
      {METRIC_ORDER.map((key) => (
        <label key={key} className={key === value ? 'selected' : undefined}>
          <input
            type="radio"
            name={name}
            value={key}
            checked={key === value}
            onChange={() => onChange(key)}
          />
          {METRICS[key].label}
        </label>
      ))}
      </div>
    </fieldset>
  )
}
