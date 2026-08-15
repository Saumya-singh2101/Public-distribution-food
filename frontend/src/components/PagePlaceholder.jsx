import { useOutletContext } from 'react-router-dom'

import PageHeader from './PageHeader.jsx'

// Every page is this until its feature session lands. It exists so the shell
// can be reviewed on its own: type, colour, spacing and the role state, with
// no data pretending to be real.
//
// Deliberately NOT a coloured left-border card. Per CLAUDE.md, a left-border
// means a severity value is attached to the row it sits on. An empty state
// carries no severity, so it gets a plain hairline border instead — spending
// the severity idiom here would blunt it before the trace table needs it.
export default function PagePlaceholder({ title, note }) {
  const { role } = useOutletContext()

  return (
    <article>
      <PageHeader title={title} note={note} />

      <div className="px-8 py-8">
        <div className="min-h-region max-w-4xl rounded border border-navy/10 bg-white p-8 shadow-card">
          <p className="text-sm text-navy/60">
            Shell only. This page has no content yet.
          </p>
          <p className="mt-4 text-sm text-navy">
            Active role: <span className="font-medium">{role}</span>
          </p>
        </div>
      </div>
    </article>
  )
}
