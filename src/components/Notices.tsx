import type { SearchResponse } from '../search/search'

/** A warning above the list when results are not what was typed. */
export function ResultsNotice({ response }: { response: SearchResponse }) {
  const onlyClose = response.results.every((r) => r.matchType.startsWith('close'))
  let message = ''
  if (response.kind === 'partial') message = 'No company matches all your words. These match only some of them.'
  else if (response.kind === 'suggestions') message = 'No company has this CIN. Did you mean one of these?'
  else if (onlyClose) message = 'No match for that exact spelling. Showing close spellings.'
  if (!message) return null
  return <p className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3">{message}</p>
}

interface NoResultsProps {
  hiddenByFilters: number
  onClearFilters: () => void
}

export function NoResults({ hiddenByFilters, onClearFilters }: NoResultsProps) {
  return (
    <div className="rounded-lg border border-line bg-white p-8 text-center">
      <h2 className="text-lg font-semibold text-navy">No companies found</h2>
      {hiddenByFilters > 0 ? (
        <>
          <p className="mt-2 text-muted">Matches hidden by your filters: {hiddenByFilters}</p>
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 cursor-pointer rounded-md bg-accent px-4 py-2 font-medium text-white"
          >
            Clear filters
          </button>
        </>
      ) : (
        <p className="mt-2 text-muted">Check the spelling, try fewer words, or enter at least 4 characters of the CIN.</p>
      )}
    </div>
  )
}
