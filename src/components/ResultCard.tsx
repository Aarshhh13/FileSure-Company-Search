import { Link, useLocation } from 'react-router'
import { nameCounts } from '../companies'
import type { MatchType, SearchResult } from '../search/search'
import { formatDate } from '../format'
import { CopyButton } from './CopyButton'
import { StatusBadge } from './StatusBadge'

/** Tells the user why a company is in the list. */
const MATCH_LABELS: Record<MatchType, string> = {
  cin: 'CIN match',
  'exact-name': 'Name match',
  'exact-old-name': 'Former name match',
  name: 'Name contains your words',
  'old-name': 'Former name contains your words',
  'close-name': 'Close spelling',
  'close-old-name': 'Close spelling of former name',
  partial: 'Not an exact match',
  all: '',
}

export function ResultCard({ result, isSuggestion }: { result: SearchResult; isSuggestion: boolean }) {
  const { company, matchType } = result
  const { search } = useLocation()
  const sharedBy = nameCounts.get(company.name)!
  const matchedOldName = matchType.includes('old')
  const label = isSuggestion ? 'Possible CIN' : MATCH_LABELS[matchType]

  return (
    <article className="rounded-lg border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="text-lg font-semibold text-navy">
          <Link to={`/company/${company.cin}`} state={{ search }} className="hover:underline">
            {company.name}
          </Link>
        </h2>
        <StatusBadge status={company.status} />
      </div>

      {company.oldName && (
        <p
          className={`mt-1 text-sm ${matchedOldName ? 'inline-block rounded bg-yellow-100 px-2 py-1 font-medium' : 'text-muted'}`}
        >
          Formerly {company.oldName}
        </p>
      )}
      {sharedBy > 1 && (
        <p className="mt-1 text-sm text-amber-800">
          {sharedBy} companies have this name. Check the CIN and state.
        </p>
      )}

      <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-[2fr_1fr_1fr]">
        <div>
          <dt className="text-muted">CIN</dt>
          <dd className="flex items-center gap-2 font-medium tabular-nums">
            <span className="break-all">{company.cin}</span>
            <CopyButton cin={company.cin} />
          </dd>
        </div>
        <div>
          <dt className="text-muted">State</dt>
          <dd className="font-medium">{company.state}</dd>
        </div>
        <div>
          <dt className="text-muted">Incorporated</dt>
          <dd className="font-medium">{formatDate(company.incorporated)}</dd>
        </div>
      </dl>

      <div className="mt-3 flex justify-between gap-3 border-t border-line pt-2 text-sm">
        <span className="text-muted">{label}</span>
        <Link
          to={`/company/${company.cin}`}
          state={{ search }}
          aria-label={`View details of ${company.name}, ${company.cin}`}
          className="shrink-0 font-medium text-accent hover:underline"
        >
          View details
        </Link>
      </div>
    </article>
  )
}
