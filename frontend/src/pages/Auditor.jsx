import { useState } from 'react'

import { apiFetch } from '../api.js'
import EmptyState, { ErrorState } from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingRegion, SkeletonRows } from '../components/Skeleton.jsx'
import { useApi } from '../hooks/useApi.js'
import { BUTTON_PRIMARY, CARD, COLUMN_HEAD, FIELD, LABEL } from '../ui.js'

// F6 on screen: the append-only trail, and the claim that the score can be
// re-derived from stored inputs at any later date.
//
// The recompute result is the demo moment, so identical and mismatch are made
// unmistakable at a glance — a full-width band in green or coral with the two
// scores side by side, not a word at the end of a sentence. A judge should be
// able to read the outcome from the back of the room.

const DEFAULT_CASE = 'C-0041'

const STAMP = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// Each event type says its own sentence. A raw JSON payload on screen is a
// developer reading their own log; this page is read by someone checking work.
function describe(row) {
  const p = row.payload ?? {}
  switch (row.event_type) {
    case 'CASE_OPENED':
      return `Shop #${p.shop_id}, cycle ${p.period}. Scored ${p.score} (${p.severity}), coverage ${p.coverage_pct}%, gap at ${p.gap_hop ?? 'none located'}.`
    case 'RULE_FIRED':
      return `${p.rule_id}: read ${p.raw_value} against ${p.threshold}. Added ${p.contribution}.`
    case 'COMPLAINT_LINKED':
      return `${p.count} complaint${p.count === 1 ? '' : 's'} inside the ${p.window_days}-day window. Bonus ${p.contribution ? `+${p.contribution}` : 'not applied'}.`
    case 'NOTE_ADDED':
      return p.text ?? ''
    case 'SCORE_RECOMPUTED':
      return p.identical
        ? `Re-derived from stored inputs: ${p.recomputed?.score}. Identical to the stored score.`
        : `Re-derived from stored inputs: ${p.recomputed?.score}, against a stored ${p.stored?.score}. Divergence.`
    default:
      return JSON.stringify(p)
  }
}

export default function Auditor() {
  const [caseId, setCaseId] = useState(DEFAULT_CASE)
  const [result, setResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [failure, setFailure] = useState(null)

  const { data: cases } = useApi('/api/cases')
  const { data: trail, error, loading, reload } = useApi(caseId ? `/api/audit/${caseId}` : null)

  async function recompute() {
    setRunning(true)
    setFailure(null)
    try {
      const outcome = await apiFetch(`/api/cases/${caseId}/recompute`, { method: 'POST' })
      setResult(outcome)
      // The SCORE_RECOMPUTED row the POST just wrote should appear below
      // without a page reload — that is the point being demonstrated.
      reload()
    } catch (err) {
      setFailure(err.message)
    } finally {
      setRunning(false)
    }
  }

  return (
    <article>
      <PageHeader
        title="Auditor"
        note="Every event ever written against a case, oldest first. Nothing here can be edited or removed — a recompute adds a row, it never rewrites one."
      />

      <div className="space-y-8 px-8 py-8">
        <div className="flex flex-wrap items-end gap-4">
          <label className="block">
            <span className={LABEL}>Case</span>
            <select
              value={caseId}
              onChange={(event) => {
                setCaseId(event.target.value)
                setResult(null)
                setFailure(null)
              }}
              className={FIELD}
            >
              {(cases ?? [{ case_id: DEFAULT_CASE, shop: { id: '4521', name: 'FPS Sitapur-12' } }]).map(
                (item) => (
                  <option key={item.case_id} value={item.case_id}>
                    {item.case_id} — {item.shop.name}
                  </option>
                ),
              )}
            </select>
          </label>

          <button type="button" onClick={recompute} disabled={running} className={BUTTON_PRIMARY}>
            {running ? 'Re-deriving…' : 'Recompute from stored inputs'}
          </button>
        </div>

        {failure ? <ErrorState error={failure} /> : null}

        {result ? <RecomputeResult result={result} /> : null}

        <section>
          <h2 className="font-display text-xl font-semibold text-navy">
            Event trail — <span className="num">{caseId}</span>
          </h2>

          {error ? (
            <div className="mt-4">
              <ErrorState error={error}>
                Start the backend with <code>uvicorn app.main:app --reload --port 8000</code>.
              </ErrorState>
            </div>
          ) : null}

          {loading ? (
            <div className="mt-4">
              <LoadingRegion label="Loading the audit trail">
                <SkeletonRows rows={5} />
              </LoadingRegion>
            </div>
          ) : null}

          {trail && trail.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="Nothing has happened to this case yet">
                The case exists but carries no events. That is a real answer, not a missing one —
                events appear here as the case is opened, scored, noted and re-derived.
              </EmptyState>
            </div>
          ) : null}

          {trail && trail.length > 0 ? (
            <>
              <div className="mt-4 grid grid-cols-[176px_112px_160px_1fr] gap-4 border-b border-navy/10 px-4 pb-2">
                <span className={COLUMN_HEAD}>When</span>
                <span className={COLUMN_HEAD}>Actor</span>
                <span className={COLUMN_HEAD}>Event</span>
                <span className={COLUMN_HEAD}>Detail</span>
              </div>

              <ol>
                {trail.map((row) => (
                  <li
                    key={row.id}
                    className={`${CARD} mt-2 grid grid-cols-[176px_112px_160px_1fr] items-baseline gap-4 px-4 py-4`}
                  >
                    <time className="num text-sm text-navy/60">
                      {STAMP.format(new Date(row.created_at))}
                    </time>
                    <span className="text-sm text-navy/60">{row.actor_role}</span>
                    <span className="text-sm font-medium text-navy">{row.event_type}</span>
                    <span className="text-sm text-navy/70">{describe(row)}</span>
                  </li>
                ))}
              </ol>

              <p className="mt-4 text-xs text-navy/50">
                <span className="num">{trail.length}</span> events. Append-only: there is no code
                path anywhere in this build that can edit or remove one.
              </p>
            </>
          ) : null}
        </section>
      </div>
    </article>
  )
}

// The contrast that has to survive being seen for two seconds: colour, a wide
// band, and the two numbers next to each other. The word is the last thing
// carrying the meaning, not the first.
function RecomputeResult({ result }) {
  const same = result.identical

  return (
    <section
      className={`${CARD} border-l-4 ${same ? 'border-l-green' : 'border-l-coral'} p-6`}
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center gap-8">
        <div>
          <p className={COLUMN_HEAD}>Stored on the day</p>
          <p className="num font-display text-4xl font-semibold text-navy">
            {result.stored.score}
          </p>
        </div>

        <span className="font-display text-2xl text-navy/30" aria-hidden="true">
          →
        </span>

        <div>
          <p className={COLUMN_HEAD}>Re-derived just now</p>
          <p className="num font-display text-4xl font-semibold text-navy">
            {result.recomputed.score}
          </p>
        </div>

        <div
          className={`ml-auto rounded px-6 py-4 ${
            same ? 'bg-green text-white' : 'bg-coral text-white'
          }`}
        >
          <p className="font-display text-2xl font-semibold">
            {/* U+2713, a typographic check mark, not an emoji. */}
            {same ? 'IDENTICAL ✓' : 'MISMATCH'}
          </p>
        </div>
      </div>

      <p className="mt-4 border-t border-navy/10 pt-4 text-sm text-navy/70">
        {same
          ? 'The same stored inputs and the same rulebook produced the same score. Severity, coverage and the located gap all match.'
          : 'The re-derivation disagrees with what was stored. The stored case has NOT been overwritten — the disagreement is the finding, and it has been written to the trail below.'}
      </p>

      <dl className="mt-4 grid grid-cols-[160px_1fr_1fr] gap-2 text-sm">
        <dt className={COLUMN_HEAD} />
        <dd className={COLUMN_HEAD}>Stored</dd>
        <dd className={COLUMN_HEAD}>Recomputed</dd>
        {['severity', 'coverage_pct', 'gap_hop', 'rulebook_version'].map((field) => (
          <Row key={field} field={field} result={result} />
        ))}
      </dl>
    </section>
  )
}

function Row({ field, result }) {
  const stored = String(result.stored[field])
  const fresh = String(result.recomputed[field])
  const differs = stored !== fresh

  return (
    <>
      <dt className="text-navy/50">{field}</dt>
      <dd className="num text-navy">{stored}</dd>
      <dd className={`num ${differs ? 'font-medium text-coral' : 'text-navy'}`}>{fresh}</dd>
    </>
  )
}
