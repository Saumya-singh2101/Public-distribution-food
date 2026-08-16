import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { apiFetch } from '../api.js'
import Ladder from '../components/Ladder.jsx'
import PageHeader from '../components/PageHeader.jsx'
import TraceTable from '../components/TraceTable.jsx'
import { HOP_LABEL, SEVERITY_BORDER, SEVERITY_TEXT } from '../severity.js'

const DATE = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export default function CaseDetail() {
  const { caseId } = useParams()
  const [detail, setDetail] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let live = true
    setDetail(null)
    setError(null)
    apiFetch(`/api/cases/${caseId}`)
      .then((data) => live && setDetail(data))
      .catch((err) => live && setError(err.message))
    return () => {
      live = false
    }
  }, [caseId])

  if (error) {
    return (
      <article>
        <PageHeader title="Case Detail" note={`Case ${caseId}`} />
        <div className="px-8 py-8">
          <p className="rounded border border-navy/10 bg-white p-6 text-sm text-navy/60 shadow-card">
            Could not load {caseId}: {error}
          </p>
        </div>
      </article>
    )
  }

  if (!detail) {
    return (
      <article>
        <PageHeader title="Case Detail" note={`Case ${caseId}`} />
        <div className="px-8 py-8">
          <p className="rounded border border-navy/10 bg-white p-6 text-sm text-navy/60 shadow-card">
            Loading case {caseId} from the API…
          </p>
        </div>
      </article>
    )
  }

  const { shop, complaint_bonus: bonus } = detail

  return (
    <article>
      <PageHeader
        title={shop.name}
        note={`Case ${detail.case_id} · Shop #${shop.id} · ${shop.block} · opened ${DATE.format(
          new Date(detail.opened_at),
        )}`}
      />

      <div className="space-y-8 px-8 py-8">
        <Link to="/" className="inline-block text-sm text-navy/60 hover:text-navy">
          ← All cases
        </Link>

        {/* Headline: the score, its band, and — inseparably — how much of the
            rulebook we were actually able to run to get it. */}
        <section
          className={`rounded border-y border-r border-navy/10 border-l-4 ${
            SEVERITY_BORDER[detail.severity]
          } bg-white p-6 shadow-card`}
        >
          <div className="flex flex-wrap items-end gap-8">
            <div>
              <p className="text-xs uppercase tracking-wide text-navy/50">Score</p>
              <p className="num font-display text-5xl font-semibold text-navy">
                {detail.score}
                <span className="text-2xl font-normal text-navy/40">/100</span>
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-navy/50">Severity</p>
              <p className={`font-display text-2xl font-semibold ${SEVERITY_TEXT[detail.severity]}`}>
                {detail.severity}
              </p>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wide text-navy/50">Gap located at</p>
              <p className="font-display text-2xl font-semibold text-navy">
                {HOP_LABEL[detail.gap_hop] ?? 'Not localised'}
              </p>
            </div>

            <CoverageBadge coverage={detail.coverage_pct} score={detail.score} />
          </div>

          <p className="mt-4 border-t border-navy/10 pt-4 text-xs text-navy/50">
            Rulebook v{detail.rulebook_version} · status {detail.status}
          </p>
        </section>

        <Ladder cycle={detail.cycle} gapHop={detail.gap_hop} />

        <TraceTable hits={detail.rule_hits} />

        {/* Corroboration is shown as its own block, not folded into the trace:
            it is not a rule, it is the public agreeing with one. */}
        <section>
          <h2 className="font-display text-xl font-semibold text-navy">
            Linked complaints{' '}
            <span className="num text-base font-normal text-navy/50">
              ({bonus.count} in {bonus.window_days} days
              {bonus.contribution ? `, +${bonus.contribution}` : ', no bonus'})
            </span>
          </h2>

          {detail.complaints.length === 0 ? (
            <p className="mt-4 rounded border border-navy/10 bg-white p-6 text-sm text-navy/60 shadow-card">
              No complaints filed against this shop inside the window.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {detail.complaints.map((complaint) => (
                <li
                  key={complaint.id}
                  className="rounded border border-navy/10 bg-white px-4 py-4 shadow-card"
                >
                  <p className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-wide text-navy/50">
                    <span>{complaint.category.replace(/_/g, ' ')}</span>
                    <span>{complaint.source.replace(/_/g, ' ')}</span>
                    <time className="num">{DATE.format(new Date(complaint.filed_at))}</time>
                    <span className={complaint.status === 'open' ? 'text-gold' : 'text-green'}>
                      {complaint.status}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-navy">{complaint.text}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-navy">Memo</h2>
          <p className="mt-4 rounded border border-navy/10 bg-white p-6 leading-relaxed text-navy shadow-card">
            {detail.memo}
          </p>
          {/* Said plainly on the screen an officer reads, not only in the deck:
              this sentence is assembled from the trace above by a template. */}
          <p className="mt-2 text-xs text-navy/50">
            Assembled from the fired rules above by a template. Not generated by a language model.
          </p>
        </section>
      </div>
    </article>
  )
}

// "87 / 100 · signal coverage 100%". The two numbers travel together on
// purpose: a score means something different when a fifth of the rulebook
// could not be run, and separating them lets a reader forget that.
function CoverageBadge({ coverage, score }) {
  const partial = coverage < 100
  return (
    <div className="ml-auto">
      <p className="text-xs uppercase tracking-wide text-navy/50">Signal coverage</p>
      <p
        className={`num font-display text-2xl font-semibold ${partial ? 'text-gold' : 'text-green'}`}
      >
        {coverage}%
      </p>
      <p className="num mt-1 text-xs text-navy/50">
        {score} / 100 · signal coverage {coverage}%
      </p>
      {partial ? (
        <p className="mt-1 max-w-[240px] text-xs text-navy/50">
          Some rules could not be evaluated. They are greyed in the trace and scored nothing.
        </p>
      ) : null}
    </div>
  )
}
