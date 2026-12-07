import { useId, useState, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react'
import { Legend } from '../legend/Legend'
import './line-chart.css'

type Colour = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

export interface LineChartSeries {
  readonly name: string
  /** One per category, oldest first. */
  readonly values: readonly number[]
  /** 1 to 8 (`chart/series/N`). Its place in the list by default. */
  readonly colour?: Colour
}

export interface LineChartProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** What the chart shows. Its accessible name. */
  readonly label: string
  /** The x axis, oldest first. */
  readonly categories: readonly string[]
  /** One to eight. */
  readonly series: readonly LineChartSeries[]
  /** For the axis, the tooltip and screen readers. */
  readonly format?: (value: number) => string
  readonly min?: number
  readonly max?: number
  /** The plot's height in px. */
  readonly height?: number
  /** Names at the end of each line. On for four series or fewer. */
  readonly endLabels?: boolean
}

const b = 'rost-line-chart'
const LABEL = 14 // typography/label/line-height: the end labels are kept this far apart
const plain = (v: number) => v.toLocaleString('en')

/** A tidy axis: a round step, four or five lines, from `lo` up past `hi`. */
export function lineChartTicks(lo: number, hi: number): number[] {
  if (hi === lo) hi = lo + 1
  const raw = (hi - lo) / 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const start = Math.floor(lo / step) * step
  const ticks: number[] = []
  for (let v = start; v < hi + step - step * 1e-9; v += step) ticks.push(Number(v.toFixed(10)))
  return ticks
}

/** Moves the end labels apart so none overlap, keeping them inside the plot. */
function spread(ys: { y: number; i: number }[], height: number) {
  const s = [...ys].sort((a, c) => a.y - c.y)
  for (let k = 1; k < s.length; k++) s[k].y = Math.max(s[k].y, s[k - 1].y + LABEL)
  const over = s.length ? s[s.length - 1].y - (height - LABEL / 2) : 0
  if (over > 0) for (const p of s) p.y -= over
  for (let k = s.length - 2; k >= 0; k--) s[k].y = Math.min(s[k].y, s[k + 1].y - LABEL)
  return s
}

/**
 * How a few things changed over the same stretch of time, one line each.
 * Built from contracts/line-chart.contract.yaml.
 */
export function LineChart({ label, categories, series, format = plain, min, max, height = 200, endLabels, className, ...rest }: LineChartProps) {
  const id = useId()
  const [active, setActive] = useState<number | null>(null)
  const n = categories.length
  const all = series.flatMap((s) => s.values)
  const lo = min ?? Math.min(0, ...all)
  const ticks = lineChartTicks(lo, max ?? Math.max(...all))
  const top = max ?? ticks[ticks.length - 1]
  const bottom = min ?? ticks[0]
  const y = (v: number) => (1 - (v - bottom) / (top - bottom || 1)) * height
  const x = (i: number) => (n > 1 ? (i / (n - 1)) * 100 : 50)
  const colour = (s: LineChartSeries, i: number) => s.colour ?? (((i % 8) + 1) as Colour)
  const showEnds = endLabels ?? series.length <= 4
  const every = Math.max(1, Math.ceil(n / 12))
  const visibleTicks = ticks.filter((t) => t >= bottom && t <= top)

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setActive(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1)))))
  }
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = active ?? -1
    const next = { ArrowRight: Math.min(n - 1, at + 1), ArrowLeft: Math.max(0, at < 0 ? n - 1 : at - 1), Home: 0, End: n - 1 }[e.key]
    if (next != null) { e.preventDefault(); setActive(next) }
    else if (e.key === 'Escape') setActive(null)
  }

  return (
    <figure aria-label={label} className={[b, className].filter(Boolean).join(' ')} {...rest}>
      <div className={`${b}__body`}>
        <div className={`${b}__y-axis`} style={{ height }} aria-hidden="true">
          {visibleTicks.map((t) => (
            <span key={t} className={`${b}__y-label`} style={{ marginTop: y(t) - LABEL / 2 }}>{format(t)}</span>
          ))}
        </div>
        <div
          className={`${b}__plot`}
          style={{ height }}
          tabIndex={0}
          role="img"
          aria-label={`${label}. Left and right arrows read the values.`}
          aria-describedby={`${id}-now`}
          onPointerMove={pick}
          onPointerLeave={() => setActive(null)}
          onKeyDown={key}
          onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) setActive(n - 1) }}
          onBlur={() => setActive(null)}
        >
          {visibleTicks.map((t) => <span key={t} className={`${b}__grid-line`} style={{ top: y(t) }} />)}
          <svg className={`${b}__svg`} viewBox={`0 0 100 ${height}`} preserveAspectRatio="none">
            {series.map((s, i) => (
              <g key={s.name} className={`${b}__series-${colour(s, i)}`}>
                <polyline className={`${b}__line`} points={s.values.map((v, k) => `${x(k)},${y(v)}`).join(' ')} />
              </g>
            ))}
          </svg>
          {active != null && <span className={`${b}__crosshair`} style={{ left: `${x(active)}%` }} />}
          {series.map((s, i) => {
            const k = active ?? n - 1
            return <span key={s.name} className={`${b}__series-${colour(s, i)} ${b}__dot`} style={{ left: `${x(k)}%`, top: y(s.values[k]) }} />
          })}
          {active != null && (
            <div className={`${b}__tooltip`} style={x(active) > 50 ? { right: `calc(${100 - x(active)}% + 8px)` } : { left: `calc(${x(active)}% + 8px)` }}>
              <span className={`${b}__tooltip-title`}>{categories[active]}</span>
              {series.map((s, i) => (
                <span key={s.name} className={`${b}__tooltip-row`}>
                  <span className={`${b}__series-${colour(s, i)} ${b}__swatch`} />
                  {s.name}
                  <span className={`${b}__tooltip-value`}>{format(s.values[active])}</span>
                </span>
              ))}
            </div>
          )}
        </div>
        {showEnds && (
          <div className={`${b}__ends`} style={{ height }} aria-hidden="true">
            {spread(series.map((s, i) => ({ y: y(s.values[n - 1]), i })), height).map(({ y: at, i }) => (
              <span key={series[i].name} className={`${b}__end-label`} style={{ marginTop: at - LABEL / 2 }}>{series[i].name}</span>
            ))}
          </div>
        )}
        <div className={`${b}__x-axis`} aria-hidden="true">
          {categories.map((c, i) => (i % every && i !== n - 1 ? null : (
            <span key={i} className={`${b}__x-label`} style={{ left: `${x(i)}%`, transform: `translateX(${i === 0 ? 0 : i === n - 1 ? -100 : -50}%)` }}>{c}</span>
          )))}
        </div>
      </div>
      <span id={`${id}-now`} className={`${b}__table`} aria-live="polite">
        {active != null && `${categories[active]}: ${series.map((s) => `${s.name} ${format(s.values[active])}`).join(', ')}`}
      </span>
      {series.length > 1 && <Legend items={series.map((s, i) => ({ label: s.name, series: colour(s, i) }))} />}
      <table className={`${b}__table`}>
        <caption>{label}</caption>
        <thead><tr><th scope="col" />{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
        <tbody>
          {categories.map((c, k) => (
            <tr key={k}><th scope="row">{c}</th>{series.map((s) => <td key={s.name}>{format(s.values[k])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
