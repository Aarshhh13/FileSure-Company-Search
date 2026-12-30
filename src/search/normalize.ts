import { editDistance } from './typo'

const ABBREVIATIONS: Record<string, string> = { pvt: 'private', ltd: 'limited' }
const LEGAL_WORDS = ['private', 'limited']

/** "Aarohan Infra (India) Pvt. Ltd." -> ["aarohan","infra","india","private","limited"] */
export function toWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => ABBREVIATIONS[word] ?? word)
}

/** True for "private" and "limited", including one-letter slips such as "limted". */
export function isLegalWord(word: string): boolean {
  return LEGAL_WORDS.some((legal) => word === legal || (word.length >= 5 && editDistance(word, legal) <= 1))
}

/** The words that identify a company: everything except "private", "limited" and "india". */
export function coreWords(words: string[]): string[] {
  return words.filter((word) => word !== 'india' && !isLegalWord(word))
}
