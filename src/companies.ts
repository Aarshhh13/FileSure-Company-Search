// Loads the data once and prepares things the interface needs.
import data from './data/companies.json'
import { coreWords, toWords } from './search/normalize'
import { createSearch } from './search/search'
import type { Company } from './types'

export const companies = data as Company[]
export const searchCompanies = createSearch(companies)
export const states = [...new Set(companies.map((c) => c.state))].sort()

/** How many companies share each current name, so cards can warn about it. */
export const nameCounts = new Map<string, number>()
for (const { name } of companies) nameCounts.set(name, (nameCounts.get(name) ?? 0) + 1)

const byCin = new Map(companies.map((c) => [c.cin, c]))
export const findCompany = (cin: string) => byCin.get(cin.toUpperCase())

/** The name without "India", "Private" and "Limited". */
const baseName = (name: string) => coreWords(toWords(name)).join(' ')

/** Other companies whose current or former name has the same base name as this one. */
export function similarCompanies(company: Company): Company[] {
  const names = (c: Company) => [c.name, ...(c.oldName ? [c.oldName] : [])].map(baseName)
  const own = new Set(names(company))
  return companies.filter((other) => other.cin !== company.cin && names(other).some((n) => own.has(n)))
}
