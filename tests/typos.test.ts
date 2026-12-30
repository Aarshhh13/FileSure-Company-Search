// Puts one typo into one word of every distinct company name and checks the results.
import { expect, it } from 'vitest'
import data from '../src/data/companies.json'
import { coreWords, toWords } from '../src/search/normalize'
import { createSearch } from '../src/search/search'
import type { Company } from '../src/types'

const companies = data as Company[]
const search = createSearch(companies)
const core = (name: string) => coreWords(toWords(name))

/** Every way to drop a letter, replace it with "x", or swap it with the next one. */
function typos(word: string): string[] {
  const results = new Set<string>()
  for (let i = 0; i < word.length; i++) {
    const before = word.slice(0, i)
    results.add(before + word.slice(i + 1))
    results.add(before + 'x' + word.slice(i + 1))
    // The last letter has no neighbour to swap with.
    if (i < word.length - 1) results.add(before + word[i + 1] + word[i] + word.slice(i + 2))
  }
  results.delete(word)
  return [...results]
}

it('finds the right companies, and only those, despite one typo', () => {
  const failures: string[] = []
  let checked = 0

  for (const name of new Set(companies.map((c) => core(c.name).join(' ')))) {
    const words = name.split(' ')
    // Worked out from the data itself, without using the search code's matching.
    const expected = companies
      .filter((c) =>
        [c.name, c.oldName ?? ''].some((n) => words.every((w) => core(n).includes(w))),
      )
      .map((c) => c.cin)
      .sort()

    words.forEach((word, position) => {
      if (word.length < 4) return
      for (const typo of typos(word)) {
        const query = words.with(position, typo).join(' ')
        const response = search(query)
        const found = response.results.map((r) => r.company.cin).sort()
        checked++
        // A "partial" fallback is a failure here, even if it includes the right companies.
        if (response.kind !== 'matches' || found.join() !== expected.join()) failures.push(query)
      }
    })
  }

  console.log(`Checked ${checked} typo searches, ${failures.length} failed`)
  expect(failures.slice(0, 20)).toEqual([])
}, 280_000)
