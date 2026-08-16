import { TRACE_ROW } from '../severity.js'
import { COLUMN_HEAD } from '../ui.js'

// The reasoning trace. Every rule the rulebook holds gets a row, including the
// ones that passed and the ones we could not evaluate — the trace is a record
// of what was examined, not a list of accusations.
//
// Three visually distinct states, because conflating two of them is how an
// audit system loses credibility:
//   fired   coral edge, full-strength type, its weight in the score
//   passed  green edge, muted type, a dash where the weight would be
//   skipped  grey edge, GREYED AND ITALIC — we could not check this, and it
//            must never read as "we checked and it was fine"

const GRID = 'grid grid-cols-[1fr_120px_120px_88px_96px] items-center gap-4'

export default function TraceTable({ hits }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-navy">Reasoning trace</h2>
      <p className="mt-1 text-sm text-navy/60">
        Every rule in the rulebook, what it read, and what it did about it.
      </p>

      <div className={`${GRID} mt-4 border-b border-navy/10 px-4 pb-2`}>
        <span className={COLUMN_HEAD}>Rule</span>
        <span className={COLUMN_HEAD}>Reading</span>
        <span className={COLUMN_HEAD}>Threshold</span>
        <span className={COLUMN_HEAD}>Weight</span>
        <span className={COLUMN_HEAD}>Status</span>
      </div>

      <ul>
        {hits.map((hit) => {
          const state = TRACE_ROW[hit.status] ?? TRACE_ROW.passed
          return (
            <li
              key={hit.rule_id}
              // Not the shared CARD class: CARD sets bg-white, and the skipped
              // row needs bg-navy/5. Two background utilities of equal
              // specificity are resolved by stylesheet order, not by the order
              // written here, so the greyed row would win or lose at random.
              // Same radius and shadow tokens, background left to the state.
              className={`${GRID} ${state.row} mt-2 rounded border-y border-r border-navy/10 border-l-4 ${state.border} px-4 py-4 shadow-card`}
            >
              <span>
                <span className="block">{hit.label}</span>
                <span className="block text-xs text-navy/40">{hit.rule_id}</span>
              </span>

              <span className="num text-sm">
                {/* null reading is the whole point of a skipped row: there was
                    nothing to quote. */}
                {hit.raw_value ?? 'no reading'}
              </span>

              <span className="num text-sm">{hit.threshold}</span>

              <span className="num text-sm">
                {hit.status === 'fired' ? `+${hit.contribution}` : '—'}
              </span>

              <span className={`text-sm ${state.labelClass}`}>{state.label}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
