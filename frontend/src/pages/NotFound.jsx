import { Link } from 'react-router-dom'

import PageHeader from '../components/PageHeader.jsx'

// CLAUDE.md bans unstyled 404s. A wrong URL in front of judges should look
// like part of the product, not like a stack trace. It uses the same header
// band and content region as every other screen for exactly that reason.
export default function NotFound() {
  return (
    <article>
      <PageHeader
        title="No such screen"
        note="That route is not part of this build."
      />

      <div className="px-8 py-8">
        <div className="min-h-region max-w-4xl rounded border border-navy/10 bg-white p-8 shadow-card">
          <p className="text-sm text-navy/60">
            Check the address, or start again from the ranked case list.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded border border-navy/20 px-4 py-2 text-sm font-medium text-navy transition-colors hover:border-navy"
          >
            Back to the case list
          </Link>
        </div>
      </div>
    </article>
  )
}
