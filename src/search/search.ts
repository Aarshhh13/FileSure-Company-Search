import type { Company, Status } from '../types'
import { findByCin, looksLikeCin, suggestCins } from './cin'
import { coreWords, toWords } from './normalize'
import { indexName, matchWords, type IndexedName } from './nameMatch'
import { allowedTypos, editDistance } from './typo'

/** Listed from strongest to weakest. This order is the ranking. */
export const MATCH_TYPES = [
  'cin',
  'exact-name',
  'exact-old-name',
  'name',
  'old-name',
  'close-name',
  'close-old-name',
  'partial',
  'all', // no search text: browsing
] as const
export type MatchType = (typeof MATCH_TYPES)[number]

export interface SearchResult {
  company: Company
  matchType: MatchType
}

export interface SearchResponse {
  /**
   * matches: real matches. partial: only some words matched.
   * suggestions: "did you mean?" for a mistyped CIN. none: nothing to show.
   */
  kind: 'matches' | 'partial' | 'suggestions' | 'none'
  results: SearchResult[]
}

export interface Filters {
  state?: string
  status?: Status
}

export function createSearch(companies: Company[]) {
  const index = companies.map((company) => ({
    company,
    current: indexName(company.name),
    old: company.oldName ? indexName(company.oldName) : null,
  }))

  const allNames = index.flatMap((entry) => (entry.old ? [entry.current, entry.old] : [entry.current]))
  const vocabulary = [...new Set(allNames.flatMap((name) => name.core))]
  // First words ("Devgiri", "Udayan") identify a company far better than "Foods" or "Steels".
  const brandWords = new Set(allNames.map((name) => name.core[0]))

  const knownWords = new Set(vocabulary)
  const isKnown = (word: string) => knownWords.has(word)
  const isBrand = (typed: string) =>
    [...brandWords].some(
      (brand) =>
        brand.startsWith(typed) || (!isKnown(typed) && editDistance(typed, brand) <= allowedTypos(typed)),
    )

  /** Cleans up what was typed before matching. */
  function parseQuery(query: string) {
    const words = toWords(query)
    let typed = coreWords(words)

    // A half-typed "Priv..." or "Lim..." at the end is not part of the company's name.
    const last = typed.at(-1)
    if (last && typed.length > 1 && ['private', 'limited'].some((w) => w.startsWith(last))) {
      if (!vocabulary.some((w) => w.startsWith(last))) typed = typed.slice(0, -1)
    }

    // "Lotus Field" -> "lotusfield"
    const joined: string[] = []
    for (let i = 0; i < typed.length; i++) {
      const pair = typed[i] + (typed[i + 1] ?? '')
      if (i + 1 < typed.length && isKnown(pair)) {
        joined.push(pair)
        i++
      } else {
        joined.push(typed[i])
      }
    }
    return { words, typed: joined }
  }

  /** Match type of one name, or null if not every typed word was found. */
  function rankName(typed: string[], name: IndexedName, isOld: boolean): MatchType | null {
    const { matched, usedTypo } = matchWords(typed, name.core, isKnown)
    if (matched.length < typed.length) return null
    if (typed.join(' ') === name.core.join(' ')) return isOld ? 'exact-old-name' : 'exact-name'
    if (usedTypo) return isOld ? 'close-old-name' : 'close-name'
    return isOld ? 'old-name' : 'name'
  }

  const rank = (result: SearchResult) => MATCH_TYPES.indexOf(result.matchType)

  function sortResults(results: SearchResult[], queryWords: string[]) {
    // Among equal matches, prefer the name written the same way ("Limited" vs "Private Limited").
    const sameWording = ({ company, matchType }: SearchResult) => {
      const name = matchType.includes('old') ? company.oldName! : company.name
      return toWords(name).join(' ') === queryWords.join(' ') ? 0 : 1
    }
    return results.sort(
      (a, b) =>
        rank(a) - rank(b) ||
        sameWording(a) - sameWording(b) ||
        Number(b.company.status === 'Active') - Number(a.company.status === 'Active') ||
        a.company.name.localeCompare(b.company.name) ||
        a.company.state.localeCompare(b.company.state) ||
        a.company.cin.localeCompare(b.company.cin),
    )
  }

  function findByName(query: string): SearchResponse {
    const { words, typed } = parseQuery(query)
    if (typed.length === 0) return { kind: 'none', results: [] }

    const full: SearchResult[] = []
    for (const { company, current, old } of index) {
      const types = [rankName(typed, current, false), old && rankName(typed, old, true)]
      const best = MATCH_TYPES.find((type) => types.includes(type))
      if (best) full.push({ company, matchType: best })
    }
    if (full.length > 0) return { kind: 'matches', results: sortResults(full, words) }

    // Fallback: one word wrong or misremembered, but a brand word must still match.
    const partial: SearchResult[] = index
      .filter(({ current, old }) =>
        [current, old].some((name) => {
          if (!name) return false
          const { matched } = matchWords(typed, name.core, isKnown)
          return matched.length === typed.length - 1 && matched.some(isBrand)
        }),
      )
      .map(({ company }) => ({ company, matchType: 'partial' }))

    return { kind: partial.length ? 'partial' : 'none', results: sortResults(partial, words) }
  }

  function findByNumber(query: string): SearchResponse {
    const wrap = (found: Company[], kind: SearchResponse['kind']): SearchResponse => ({
      kind: found.length ? kind : 'none',
      results: found.map((company) => ({ company, matchType: 'cin' })),
    })
    const found = findByCin(companies, query)
    return found.length ? wrap(found, 'matches') : wrap(suggestCins(companies, query), 'suggestions')
  }

  return function search(query: string, filters: Filters = {}): SearchResponse {
    let response: SearchResponse
    if (!query.trim()) {
      const all = companies.map((company): SearchResult => ({ company, matchType: 'all' }))
      response = { kind: 'matches', results: sortResults(all, []) }
    } else {
      response = looksLikeCin(query) ? findByNumber(query) : findByName(query)
    }

    // Filter last, so a filter can never turn a failed exact match into unrelated partial ones.
    const results = response.results.filter(
      ({ company }) =>
        (!filters.state || company.state === filters.state) &&
        (!filters.status || company.status === filters.status),
    )
    return { kind: results.length ? response.kind : 'none', results }
  }
}
