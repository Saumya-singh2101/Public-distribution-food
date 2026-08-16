import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { apiFetch } from '../api.js'
import EmptyState, { ErrorState } from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingRegion, SkeletonRows } from '../components/Skeleton.jsx'
import { useApi } from '../hooks/useApi.js'
import { HOP_ACTION, SEVERITY_BORDER, SEVERITY_TEXT } from '../severity.js'
import { BUTTON, BUTTON_PRIMARY, CARD, FIELD, LABEL } from '../ui.js'

// The field list. Same data as the Officer screen and the same ranking, read
// for a different purpose: an officer triages, an inspector drives. So each
// row leads with where to go and what to look at when they get there.
//
// Routing is score order, not geography — declared as a scoping decision. The
// page says so rather than implying an optimised route it does not compute.

const DATE = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const TIME = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' })

export default function Inspector() {
  const { data: cases, error, loading } = useApi('/api/cases')
  const [district, setDistrict] = useState('All districts')
  const [openCase, setOpenCase] = useState(null)

  const districts = useMemo(
    () => (cases ? [...new Set(cases.map((c) => c.shop.block))].sort() : []),
    [cases],
  )

  // No client-side re-sort: the API already ranks, and its tie-break reads a
  // field this row does not carry.
  const visible = useMemo(
    () =>
      (cases ?? []).filter((c) => district === 'All districts' || c.shop.block === district),
    [cases, district],
  )

  return (
    <article>
      <PageHeader
        title="Inspector"
        note="Cases in visit order, highest score first. Add a field note against any of them — it lands in the case's audit trail."
      />

      <div className="px-8 py-8">
        <div className="mb-6 flex flex-wrap items-end gap-4">
          <label className="block">
            <span className={LABEL}>District</span>
            <select
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              className={FIELD}
            >
              {['All districts', ...districts].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <p className="ml-auto text-sm text-navy/60">
            <span className="num">{visible.length}</span>
            {cases ? ` of ${cases.length} cases` : ' cases'} · sorted by score, not by distance
          </p>
        </div>

        {error ? (
          <ErrorState error={error}>
            Start the backend with <code>uvicorn app.main:app --reload --port 8000</code>.
          </ErrorState>
        ) : null}

        {loading ? (
          <LoadingRegion label="Loading the visit list">
            <SkeletonRows rows={6} />
          </LoadingRegion>
        ) : null}

        {cases && visible.length === 0 ? (
          <EmptyState title={`No cases in ${district}`}>
            Every case in this district has been closed, or no shop there has been scored for
            cycle 2026-08. Choose another district to keep working.
          </EmptyState>
        ) : null}

        <ul>
          {visible.map((item) => (
            <li
              key={item.case_id}
              className={`${CARD} mt-2 border-l-4 ${SEVERITY_BORDER[item.severity]} px-4 py-4`}
            >
              <div className="flex flex-wrap items-start gap-4">
                <div className="min-w-[240px] flex-1">
                  <p className="font-medium text-navy">{item.shop.name}</p>
                  <p className="text-sm text-navy/60">
                    Shop #<span className="num">{item.shop.id}</span> · {item.shop.block} ·{' '}
                    {item.case_id}
                  </p>
                  <p className="mt-2 max-w-xl text-sm text-navy/70">
                    {HOP_ACTION[item.gap_hop] ??
                      'No hop localised — the ladder readings for this cycle are incomplete.'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="num font-display text-3xl font-semibold text-navy">
                    {item.score}
                  </p>
                  <p className={`text-sm font-medium ${SEVERITY_TEXT[item.severity]}`}>
                    {item.severity}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <Link to={`/cases/${item.case_id}`} className={BUTTON}>
                    Open case
                  </Link>
                  <button
                    type="button"
                    className={BUTTON}
                    aria-expanded={openCase === item.case_id}
                    onClick={() =>
                      setOpenCase(openCase === item.case_id ? null : item.case_id)
                    }
                  >
                    {openCase === item.case_id ? 'Close notes' : 'Field note'}
                  </button>
                </div>
              </div>

              {openCase === item.case_id ? <Notes caseId={item.case_id} /> : null}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

// Notes are read back from the audit trail rather than kept in local state.
// The point of the feature is that a note becomes part of the case's permanent
// record, so the page shows what the server actually stored — an optimistic
// list would look identical whether the POST landed or not.
function Notes({ caseId }) {
  const { data: trail, loading, reload } = useApi(`/api/audit/${caseId}`)
  const [text, setText] = useState('')
  const [status, setStatus] = useState(null)
  const [saving, setSaving] = useState(false)

  const notes = (trail ?? []).filter((row) => row.event_type === 'NOTE_ADDED')

  async function submit(event) {
    event.preventDefault()
    const body = text.trim()
    if (!body || saving) return

    setSaving(true)
    setStatus(null)
    try {
      const saved = await apiFetch(`/api/cases/${caseId}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text: body, actor_role: 'inspector' }),
      })
      setText('')
      setStatus({ ok: true, message: `Recorded to the audit trail as event #${saved.id}.` })
      reload()
    } catch (err) {
      setStatus({ ok: false, message: `Not recorded: ${err.message}` })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-4 border-t border-navy/10 pt-4">
      <form onSubmit={submit}>
        <label className="block">
          <span className={LABEL}>Field note</span>
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={3}
            placeholder="What you saw, and what you checked it against."
            className={`${FIELD} w-full resize-y`}
          />
        </label>

        <div className="mt-2 flex items-center gap-4">
          <button type="submit" className={BUTTON_PRIMARY} disabled={!text.trim() || saving}>
            {saving ? 'Recording…' : 'Record note'}
          </button>

          {/* aria-live so the confirmation is announced, not just shown. */}
          <p
            aria-live="polite"
            className={`text-sm ${status?.ok ? 'text-green' : 'text-coral'}`}
          >
            {status?.message ?? ''}
          </p>
        </div>
      </form>

      <div className="mt-4">
        <p className={LABEL}>
          Notes on this case (<span className="num">{notes.length}</span>)
        </p>

        {loading ? (
          <p className="text-sm text-navy/50">Reading the audit trail…</p>
        ) : notes.length === 0 ? (
          <p className="text-sm text-navy/50">
            No notes yet. The first one written here becomes part of this case permanently — the
            trail is append-only, so a note cannot be edited or withdrawn afterwards.
          </p>
        ) : (
          <ul className="space-y-2">
            {notes.map((note) => (
              <li key={note.id} className="rounded border border-navy/10 bg-bg px-4 py-2">
                <p className="text-sm text-navy">{note.payload?.text}</p>
                <p className="mt-1 text-xs text-navy/50">
                  {note.actor_role} ·{' '}
                  <time className="num">
                    {DATE.format(new Date(note.created_at))} {TIME.format(new Date(note.created_at))}
                  </time>{' '}
                  · event #<span className="num">{note.id}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
