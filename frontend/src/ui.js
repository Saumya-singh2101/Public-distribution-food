// Shared control and surface classes.
//
// One radius token and one shadow depth, per CLAUDE.md's UI conventions: every
// surface in the app is `rounded` (4px) and `shadow-card`, and there is no
// second option to reach for. Keeping the strings here rather than in each
// page is what stops a fifth button from inventing a sixth style.
//
// Focus rings are NOT here — they live in index.css as a global
// :focus-visible rule so that native controls (select, textarea) get one
// without every page having to remember.

export const CARD = 'rounded border border-navy/10 bg-white shadow-card'

export const BUTTON =
  'rounded border border-navy/20 bg-white px-4 py-2 text-sm font-medium text-navy ' +
  'transition-colors hover:border-navy disabled:cursor-not-allowed disabled:opacity-50'

// Reserved for the one action on a page that is the point of the page —
// Recompute on the Auditor screen, Record note on the Inspector screen.
export const BUTTON_PRIMARY =
  'rounded border border-navy bg-navy px-4 py-2 text-sm font-medium text-white ' +
  'transition-colors hover:border-navy/80 hover:bg-navy/90 ' +
  'disabled:cursor-not-allowed disabled:opacity-50'

export const FIELD = 'rounded border border-navy/20 bg-white px-4 py-2 text-sm text-navy'

export const LABEL = 'mb-1 block text-xs font-medium uppercase tracking-wide text-navy/50'

export const COLUMN_HEAD = 'text-xs font-medium uppercase tracking-wide text-navy/50'
