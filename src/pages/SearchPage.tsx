import { useDeferredValue, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { searchCompanies, states } from '../companies'
import { Filters } from '../components/Filters'
import { Footer } from '../components/Footer'
import { NoResults, ResultsNotice } from '../components/Notices'
import { ResultCard } from '../components/ResultCard'
import { SearchBar } from '../components/SearchBar'
import { STATUSES, type Status } from '../types'

const PAGE_SIZE = 20

export function SearchPage() {
  // Search text and filters live in the URL, so a search can be shared or bookmarked.
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  // Unknown values in a hand-edited link are ignored.
  const state = states.find((s) => s === params.get('state')) ?? ''
  const status = STATUSES.find((s) => s === params.get('status')) ?? ''
  // Also in the URL, so going back from a company page keeps the same list.
  const limit = Math.max(Number(params.get('show')) || 0, PAGE_SIZE)

  // Keeps typing smooth: results may update a moment after the text box.
  const deferredQuery = useDeferredValue(query)
  const response = useMemo(
    () => searchCompanies(deferredQuery, { state, status: status as Status }),
    [deferredQuery, state, status],
  )
  const count = response.results.length

  // A new search or filter starts again from the first page.
  function update(changes: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    if (!('show' in changes)) next.delete('show')
    setParams(next, { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy px-4 pt-6 pb-8 sm:pt-10 sm:pb-12">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-5 text-2xl font-semibold text-white sm:text-3xl">Company Search</h1>
          <SearchBar value={query} onChange={(q) => update({ q })} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[50rem] flex-1 space-y-4 px-4 py-6">
        <Filters state={state} status={status} onChange={(key, value) => update({ [key]: value })} />

        <p role="status" className="text-sm text-muted">
          {count} {count === 1 ? 'company' : 'companies'}
        </p>

        {count === 0 ? (
          <NoResults
            hiddenByFilters={state || status ? searchCompanies(deferredQuery).results.length : 0}
            onClearFilters={() => update({ state: '', status: '' })}
          />
        ) : (
          <>
            <ResultsNotice response={response} />
            {response.results.slice(0, limit).map((result) => (
              <ResultCard
                key={result.company.cin}
                result={result}
                isSuggestion={response.kind === 'suggestions'}
              />
            ))}
            {count > limit && (
              <button
                type="button"
                onClick={() => update({ show: String(limit + PAGE_SIZE) })}
                className="w-full cursor-pointer rounded-md border border-line bg-white py-3 font-medium text-accent"
              >
                Show more
              </button>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
