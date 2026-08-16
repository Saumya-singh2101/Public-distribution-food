import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { apiFetch } from '../api.js'
import PageHeader from '../components/PageHeader.jsx'
import { HOP_LABEL, SEVERITY_BORDER, SEVERITY_TEXT } from '../severity.js'

// Column template shared by the header and every row, so the two cannot drift.
const GRID = 'grid grid-cols-[1fr_180px_120px_110px_96px] items-center gap-4'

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
      className={`text-xs uppercase tracking-wide ${align === 'right' ? 'text-right' : 'text-left'} ${
        active ? 'text-navy font-medium' : 'text-navy/50 hover:text-navy'
      }`}
    >
      {label}
      {/* A caret, not an arrow glyph set: one mark, always in the same slot, so
          the header does not reflow when the sort changes. */}
      <span className="ml-1">{active ? '▾' : ''}</span>
    </button>
  )
}

export default function Officer() {
  const [cases, setCases] = useState(null)
  const [error, setError] = useState(null)
  const [district, setDistrict] = useState('All districts')
  const [severity, setSeverity] = useState('All severities')
  const [sort, setSort] = useState('score')

  useEffect(() => {
    let live = true
    apiFetch('/api/cases')
      .then((data) => live && setCases(data))
      .catch((err) => live && setError(err.message))
    return () => {
      live = false
    }
  }, [])

  // Districts come from the data rather than a hardcoded list: the filter can
  // only ever offer districts that actually have cases behind them.
  const districts = useMemo(() => {
    if (!cases) return []
    return [...new Set(cases.map((c) => c.shop.block))].sort()
  }, [cases])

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
          <Filter label="District" value={district} onChange={setDistrict}
            options={['All districts', ...districts]} />
          <Filter label="Severity" value={severity} onChange={setSeverity}
            options={['All severities', 'HIGH', 'MEDIUM', 'LOW']} />
          <p className="ml-auto text-sm text-navy/60">
            <span className="num">{visible.length}</span>
            {cases ? ` of ${cases.length} cases` : ' cases'}
          </p>
        </div>

        {error ? (
          <Notice>
            Could not reach the API: {error}. Start the backend with{' '}
            <code className="text-navy">uvicorn app.main:app --reload --port 8000</code>.
          </Notice>
        ) : null}

        {!cases && !error ? <Notice>Loading cases from the API…</Notice> : null}

        {cases ? (
          <>
            <div className={`${GRID} border-b border-navy/10 px-4 pb-2`}>
              <SortHeader label="Shop" field="shop" sort={sort} onSort={setSort} />
              <span className="text-xs uppercase tracking-wide text-navy/50">Gap located at</span>
              <SortHeader label="Coverage" field="coverage" sort={sort} onSort={setSort} />
              <SortHeader label="Score" field="score" sort={sort} onSort={setSort} />
              <span className="text-xs uppercase tracking-wide text-navy/50">Severity</span>
            </div>

            <ul>
              {visible.map((item) => (
                <li key={item.case_id}>
                  <Link
                    to={`/cases/${item.case_id}`}
                    // The left-border IS the severity value. Every row carries
                    // one, so the eye reads the column of colour down the page
                    // before it reads a single number.
                    className={`${GRID} border-l-4 ${SEVERITY_BORDER[item.severity]} mt-2 rounded border-y border-r border-navy/10 bg-white px-4 py-4 shadow-card transition-colors hover:bg-navy/5`}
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
              <Notice>No case matches this filter.</Notice>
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
      <span className="mb-1 block text-xs uppercase tracking-wide text-navy/50">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded border border-navy/20 bg-white px-4 py-2 text-sm text-navy"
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

// Plain hairline card, never a coloured left-border: a message carries no
// severity, and spending the severity idiom here would blunt it on the rows
// that do.
function Notice({ children }) {
  return (
    <p className="mt-4 rounded border border-navy/10 bg-white p-6 text-sm text-navy/60 shadow-card">
      {children}
    </p>
  )
}
