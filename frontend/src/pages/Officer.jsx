import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import EmptyState, { ErrorState } from '../components/EmptyState.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { LoadingRegion, SkeletonRows } from '../components/Skeleton.jsx'
import { useApi } from '../hooks/useApi.js'
import { HOP_LABEL, SEVERITY_BORDER, SEVERITY_TEXT } from '../severity.js'
import { CARD, COLUMN_HEAD, FIELD, LABEL } from '../ui.js'

// Column template shared by the header and every row, so the two cannot drift.
// Track widths are multiples of 8, like everything else on the page.
const GRID = 'grid grid-cols-[1fr_176px_120px_112px_96px] items-center gap-4'

// `score` is null on purpose: the API already returns cases in triage order,
// and its tie-break reads complaint_count, which this row does not carry.
// Re-sorting here by score alone would silently drop that tie-break and
// reorder equal scores at random. The backend ranks; the client only reorders
// when the officer asks for a different axis.
const SORTS = {
  score: null,
  shop: (a, b) => a.shop.name.localeCompare(b.shop.name),
  coverage: (a, b) => a.coverage_pct - b.coverage_pct || b.score - a.score,
}

function SortHeader({ label, field, sort, onSort, align = 'left' }) {
  const active = sort === field
  return (
    <button
      type="button"
      onClick={() => onSort(field)}
      aria-pressed={active}
      className={`${COLUMN_HEAD} ${align === 'right' ? 'text-right' : 'text-left'} ${
        active ? 'text-navy' : 'hover:text-navy'
      }`}
    >
      {label}
      {/* One mark, always in the same slot, so the header does not reflow when
          the sort changes. */}
      <span className="ml-1" aria-hidden="true">
        {active ? '▾' : ''}
      </span>
    </button>
  )
}

export default function Officer() {
  const { data: cases, error, loading } = useApi('/api/cases')
  const [district, setDistrict] = useState('All districts')
  const [severity, setSeverity] = useState('All severities')
  const [sort, setSort] = useState('score')

  // Districts come from the data rather than a hardcoded list: the filter can
  // only ever offer districts that actually have cases behind them.
  const districts = useMemo(
    () => (cases ? [...new Set(cases.map((c) => c.shop.block))].sort() : []),
    [cases],
  )

  const visible = useMemo(() => {
    if (!cases) return []
    const filtered = cases
      .filter((c) => district === 'All districts' || c.shop.block === district)
      .filter((c) => severity === 'All severities' || c.severity === severity)
    return SORTS[sort] ? filtered.slice().sort(SORTS[sort]) : filtered
  }, [cases, district, severity, sort])

  return (
    <article>
      <PageHeader
        title="Officer"
        note="Every open case, ranked by score. The list is the triage order — the top of it is where an inspector goes first."
      />

      <div className="px-8 py-8">
        <div className="mb-6 flex flex-wrap items-end gap-4">
          <Filter
            label="District"
            value={district}
            onChange={setDistrict}
            options={['All districts', ...districts]}
          />
          <Filter
            label="Severity"
            value={severity}
            onChange={setSeverity}
            options={['All severities', 'HIGH', 'MEDIUM', 'LOW']}
          />
          <p className="ml-auto text-sm text-navy/60">
            <span className="num">{visible.length}</span>
            {cases ? ` of ${cases.length} cases` : ' cases'}
          </p>
        </div>

        {error ? (
          <ErrorState error={error}>
            Start the backend with <code>uvicorn app.main:app --reload --port 8000</code>.
          </ErrorState>
        ) : null}

        {loading ? (
          <LoadingRegion label="Loading the ranked case list">
            <SkeletonRows rows={6} />
          </LoadingRegion>
        ) : null}

        {cases ? (
          <>
            <div className={`${GRID} border-b border-navy/10 px-4 pb-2`}>
              <SortHeader label="Shop" field="shop" sort={sort} onSort={setSort} />
              <span className={COLUMN_HEAD}>Gap located at</span>
              <SortHeader label="Coverage" field="coverage" sort={sort} onSort={setSort} />
              <SortHeader label="Score" field="score" sort={sort} onSort={setSort} />
              <span className={COLUMN_HEAD}>Severity</span>
            </div>

            <ul>
              {visible.map((item) => (
                <li key={item.case_id}>
                  <Link
                    to={`/cases/${item.case_id}`}
                    // The left-border IS the severity value. Every row carries
                    // one, so the eye reads the column of colour down the page
                    // before it reads a single number.
                    className={`${GRID} ${CARD} mt-2 border-l-4 ${
                      SEVERITY_BORDER[item.severity]
                    } px-4 py-4 transition-colors hover:bg-navy/5`}
                  >
                    <span>
                      <span className="block font-medium text-navy">{item.shop.name}</span>
                      <span className="block text-sm text-navy/60">
                        Shop #<span className="num">{item.shop.id}</span> · {item.shop.block} ·{' '}
                        {item.case_id}
                      </span>
                    </span>

                    <span className="text-sm text-navy/70">
                      {HOP_LABEL[item.gap_hop] ?? 'Not localised'}
                    </span>

                    <span className="num text-sm text-navy/70">
                      {item.coverage_pct}%
                      {item.coverage_pct < 100 ? (
                        <span className="block text-xs text-navy/40">partial signal</span>
                      ) : null}
                    </span>

                    <span className="num font-display text-2xl font-semibold text-navy">
                      {item.score}
                    </span>

                    <span className={`text-sm font-medium ${SEVERITY_TEXT[item.severity]}`}>
                      {item.severity}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>

            {visible.length === 0 ? (
              <div className="mt-2">
                <EmptyState title="No case matches this filter">
                  {district !== 'All districts' && severity !== 'All severities'
                    ? `No ${severity} case in ${district}. Widen either filter to see the rest.`
                    : 'Widen the filter to see the rest of the ranked list.'}
                </EmptyState>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
    </article>
  )
}

function Filter({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className={LABEL}>{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}
