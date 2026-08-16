// Severity and trace-state styling, in one place so a row on the Officer list
// and a row in the trace table can never disagree about what coral means.
//
// Tailwind classes are written out in full rather than composed at runtime:
// the JIT scans source text, so a class built as `border-${colour}` would be
// absent from the stylesheet and the row would silently lose its border.

export const SEVERITY_BORDER = {
  HIGH: 'border-l-coral',
  MEDIUM: 'border-l-gold',
  LOW: 'border-l-green',
}

export const SEVERITY_TEXT = {
  HIGH: 'text-coral',
  MEDIUM: 'text-gold',
  LOW: 'text-green',
}

// The rulebook stores a rule's own severity in lower case ("high"), while a
// case's band is upper case ("HIGH"). Same three colours, two vocabularies —
// mapped separately rather than case-folded at the call site, so a page never
// has to know which spelling it is holding.
export const RULE_SEVERITY_BORDER = {
  high: 'border-l-coral',
  medium: 'border-l-gold',
  low: 'border-l-green',
}

export const RULE_SEVERITY_TEXT = {
  high: 'text-coral',
  medium: 'text-gold',
  low: 'text-green',
}

// Rulebook comparisons, written the way an officer reads them rather than the
// way YAML stores them.
export const OPERATOR_SYMBOL = {
  lt: '<',
  lte: '≤',
  gt: '>',
  gte: '≥',
  eq: '=',
}

// What a located gap tells an inspector to go and do. Derived from gap_hop,
// which is the one field on a case that names a place rather than a number.
export const HOP_ACTION = {
  allocation_to_dispatch:
    'Short before it left the depot. Check the dispatch order against the weighbridge slip.',
  dispatch_to_receipt:
    'Lost on the transport leg. Check the consignment note, the vehicle log and the route.',
  receipt_to_counter:
    'Lost at the counter. Check the stock register against the ePoS dispensing record.',
}

// The three trace-row states. A skipped rule is greyed and italic — it must
// never be mistaken for a rule that passed, so it is the one state that
// changes the type style and not just the colour.
export const TRACE_ROW = {
  fired: {
    border: 'border-l-coral',
    row: 'bg-white text-navy',
    label: 'Fired',
    labelClass: 'text-coral font-medium',
  },
  passed: {
    border: 'border-l-green',
    row: 'bg-white text-navy/70',
    label: 'Passed',
    labelClass: 'text-green',
  },
  skipped: {
    border: 'border-l-navy/20',
    row: 'bg-navy/5 text-navy/40 italic',
    label: 'Skipped',
    labelClass: 'text-navy/40',
  },
}

const KG = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

export function formatKg(value) {
  return value === null || value === undefined ? null : KG.format(value)
}

export function formatPct(value) {
  // Two decimals, matching the precision the ladder is reconciled at. Nulls
  // stay null: an unmeasured hop is not a 0.00% hop.
  return value === null || value === undefined ? null : `${value.toFixed(2)}%`
}

export const HOP_LABEL = {
  allocation_to_dispatch: 'Allocation to dispatch',
  dispatch_to_receipt: 'Dispatch to receipt',
  receipt_to_counter: 'Receipt to counter',
}
