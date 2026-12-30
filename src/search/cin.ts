import type { Company } from '../types'
import { editDistance } from './typo'

const CIN_LENGTH = 21
const MIN_PARTIAL_LENGTH = 4

/** Removes spaces and hyphens so a pasted CIN still works. */
export const cleanCin = (query: string) => query.replace(/[\s-]/g, '').toUpperCase()

/** A CIN search is digits only, or starts like a CIN (L or U followed by a digit), or is one unbroken mix of letters and digits. */
export function looksLikeCin(query: string): boolean {
  const cin = cleanCin(query)
  if (!/\d/.test(cin) || !/^[A-Z0-9]+$/.test(cin)) return false
  return /^\d+$/.test(cin) || /^[LU]\d/.test(cin) || !/\s/.test(query.trim())
}

export function findByCin(companies: Company[], query: string): Company[] {
  const part = cleanCin(query)
  if (part.length < MIN_PARTIAL_LENGTH) return []
  return companies.filter((company) => company.cin.includes(part))
}

/** "Did you mean?" for a complete CIN with one wrong character. Never treated as a match. */
export function suggestCins(companies: Company[], query: string): Company[] {
  const cin = cleanCin(query)
  if (Math.abs(cin.length - CIN_LENGTH) > 1) return []
  return companies.filter((company) => editDistance(cin, company.cin) === 1)
}
