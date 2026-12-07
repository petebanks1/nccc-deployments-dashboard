import type { ChartView } from '../hooks/useChartView'
import { MetricToggle } from './MetricToggle'

interface Props {
  /** Unique per chart: groups the measure radio buttons. */
  id: string
  view: ChartView
  /** Disable "View as table" when there is nothing to show. */
  disabled?: boolean
}

/** Measure toggle + "View as table" button, shared by every chart panel. */
export function ChartControls({ id, view, disabled = false }: Props) {
  return (
    <div className="panel-controls">
      <MetricToggle name={`${id}-metric`} value={view.metric} onChange={view.setMetric} />
      <button
        type="button"
        className="toggle-button"
        aria-pressed={view.asTable}
        onClick={() => view.setAsTable((t) => !t)}
        disabled={disabled}
      >
        {view.asTable ? 'View as chart' : 'View as table'}
      </button>
    </div>
  )
}
