import { formatKg, formatPct } from '../severity.js'

// The four-hop reconciliation ladder — the core insight on one line:
// allocated -> dispatched -> weighed -> dispensed, with what was lost between
// each pair, and the located gap called out.
//
// Deliberately not a table. A table invites reading four independent numbers;
// the point is that these are four readings of the SAME grain, and the story
// is the drop between them. Nodes and connectors say that; rows do not.

const STAGES = [
  { key: 'allocated_kg', label: 'Allocated', source: 'Government allocation order' },
  { key: 'dispatched_kg', label: 'Dispatched', source: 'FCI depot weighbridge' },
  { key: 'weighed_kg', label: 'Received', source: 'Shop weighing scale' },
  { key: 'dispensed_kg', label: 'Dispensed', source: 'ePoS counter total' },
]

// Each connector sits between two stages and carries the hop id the backend
// uses, so "which hop is highlighted" is decided by the API's gap_hop and not
// by anything this component infers.
const HOPS = [
  { id: 'allocation_to_dispatch', from: 'allocated_kg', to: 'dispatched_kg', variance: null },
  {
    id: 'dispatch_to_receipt',
    from: 'dispatched_kg',
    to: 'weighed_kg',
    variance: 'variance_dispatch_to_receipt',
  },
  {
    id: 'receipt_to_counter',
    from: 'weighed_kg',
    to: 'dispensed_kg',
    variance: 'variance_receipt_to_counter',
  },
]

function Node({ stage, value }) {
  const missing = value === null || value === undefined

  return (
    <div className="min-w-[128px] flex-1 rounded border border-navy/10 bg-white p-4 shadow-card">
      <p className="text-xs uppercase tracking-wide text-navy/50">{stage.label}</p>
      {missing ? (
        // F5 on the ladder itself: a rung we have no reading for shows as
        // unreported, never as zero.
        <p className="mt-1 font-display text-xl italic text-navy/40">not reported</p>
      ) : (
        <p className="num mt-1 font-display text-xl font-semibold text-navy">
          {formatKg(value)} <span className="text-sm font-normal text-navy/50">kg</span>
        </p>
      )}
      <p className="mt-2 text-xs leading-relaxed text-navy/40">{stage.source}</p>
    </div>
  )
}

function Connector({ hop, cycle, located }) {
  const from = cycle[hop.from]
  const to = cycle[hop.to]
  const measurable = from !== null && from !== undefined && to !== null && to !== undefined

  // kg is exact subtraction of two stored readings. The percentage is the
  // BACKEND's variance wherever the backend has one — recomputing it here
  // would give the trace table and the ladder two roundings of one number.
  const deltaKg = measurable ? to - from : null
  const pct = hop.variance ? cycle[hop.variance] : measurable ? ((to - from) / from) * 100 : null

  const tone = located ? 'text-coral' : 'text-navy/60'
  const rule = located ? 'bg-coral' : 'bg-navy/15'

  return (
    <div className="flex min-w-[112px] shrink-0 flex-col items-center justify-center px-2">
      <p className={`num text-sm font-medium ${tone}`}>
        {measurable ? `${deltaKg > 0 ? '+' : ''}${formatKg(deltaKg)} kg` : '—'}
      </p>
      <div className={`my-1 h-px w-full ${rule}`} />
      <p className={`num text-xs ${tone}`}>
        {pct === null || pct === undefined ? 'not measurable' : formatPct(pct)}
      </p>
      {located ? (
        <p className="mt-1 text-center text-xs font-medium uppercase tracking-wide text-coral">
          gap located
        </p>
      ) : null}
    </div>
  )
}

export default function Ladder({ cycle, gapHop }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold text-navy">Reconciliation ladder</h2>
      <p className="mt-1 text-sm text-navy/60">
        Four readings of the same consignment. The gap is where they stop agreeing.
      </p>

      {/* Scrolls rather than wraps: a ladder that wraps stops reading as a
          single chain, which is the one thing it has to do. */}
      <div className="mt-4 flex items-stretch overflow-x-auto pb-2">
        {STAGES.map((stage, index) => (
          <div key={stage.key} className="flex items-stretch">
            <Node stage={stage} value={cycle[stage.key]} />
            {index < HOPS.length ? (
              <Connector hop={HOPS[index]} cycle={cycle} located={HOPS[index].id === gapHop} />
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}
