import { Link, useParams } from 'react-router-dom'

import EmptyState, { ErrorState } from '../components/EmptyState.jsx'
import Ladder from '../components/Ladder.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingRegion, SkeletonPanel, SkeletonRows } from '../components/Skeleton.jsx'
import TraceTable from '../components/TraceTable.jsx'
import { useApi } from '../hooks/useApi.js'
import { HOP_LABEL, SEVERITY_BORDER, SEVERITY_TEXT } from '../severity.js'
import { CARD, COLUMN_HEAD } from '../ui.js'

const DATE = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export default function CaseDetail() {
  const { caseId } = useParams()
  const { data: detail, error, loading } = useApi(`/api/cases/${caseId}`)

  if (error) {
    return (
      <article>
        <PageHeader title="Case Detail" note={`Case ${caseId}`} />
        <div className="px-8 py-8">
          <ErrorState error={error}>
            {error.includes('404')
              ? `There is no case ${caseId}. It may have been opened under a different id.`
              : 'Start the backend with uvicorn app.main:app --reload --port 8000.'}
          </ErrorState>
        </div>
      </article>
    )
  }

  if (loading) {
    return (
      <article>
        <PageHeader title="Case Detail" note={`Case ${caseId}`} />
        <div className="space-y-8 px-8 py-8">
          <LoadingRegion label={`Loading case ${caseId}`}>
            <SkeletonPanel lines={2} />
            <div className="mt-8">
              <SkeletonRows rows={4} />
            </div>
          </LoadingRegion>
        </div>
      </article>
    )
  }

  if (!detail) {
    return (
      <article>
        <PageHeader title="Case Detail" note={`Case ${caseId}`} />
        <div className="px-8 py-8">
          <EmptyState title="This case came back empty">
            The API answered for {caseId} but returned no case body.
          </EmptyState>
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
          className={`${CARD} border-l-4 ${SEVERITY_BORDER[detail.severity]} p-6`}
        >
          <div className="flex flex-wrap items-end gap-8">
            <div>
              <p className={COLUMN_HEAD}>Score</p>
              <p className="num font-display text-5xl font-semibold text-navy">
                {detail.score}
                <span className="text-2xl font-normal text-navy/40">/100</span>
              </p>
            </div>

            <div>
              <p className={COLUMN_HEAD}>Severity</p>
              <p className={`font-display text-2xl font-semibold ${SEVERITY_TEXT[detail.severity]}`}>
                {detail.severity}
              </p>
            </div>

            <div>
              <p className={COLUMN_HEAD}>Gap located at</p>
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
            <div className="mt-4">
              <EmptyState title="No complaints inside the window">
                Nothing was filed against this shop in the {bonus.window_days} days before the case
                opened. Older complaints, if any, are outside the window and were not counted.
              </EmptyState>
            </div>
          ) : (
            <ul className="mt-4 space-y-2">
              {detail.complaints.map((complaint) => (
                <li
                  key={complaint.id}
                  className={`${CARD} px-4 py-4`}
                >
                  <p className={`${COLUMN_HEAD} flex flex-wrap items-center gap-4`}>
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
          <p className={`${CARD} mt-4 p-6 leading-relaxed text-navy`}>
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
      <p className={COLUMN_HEAD}>Signal coverage</p>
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
