import { coreWords, toWords } from './normalize'
import { allowedTypos, editDistance } from './typo'

export interface IndexedName {
  words: string[] // every word, used to tell "Private Limited" from "Limited"
  core: string[] // identifying words only, used for matching
}

export function indexName(name: string): IndexedName {
  const words = toWords(name)
  return { words, core: coreWords(words) }
}

export type WordQuality = 'exact' | 'typo'

/**
 * How well one typed word matches one name word.
 * `canCorrect` is false when the typed word is already a real word in our data:
 * a correctly spelled word is never "corrected" into a different one.
 */
function matchWord(typed: string, actual: string, canCorrect: boolean): WordQuality | null {
  if (actual === typed || (typed.length >= 2 && actual.startsWith(typed))) return 'exact'
  if (!canCorrect) return null

  // Exception to the short-word rule: "ago" may mean "agro" (one letter missed).
  const missedLetter = typed.length === 3 && actual.length === 4
  const allowed = missedLetter ? 1 : allowedTypos(typed)
  // Words this different in length cannot be within the limit, so skip the slower comparison.
  if (Math.abs(typed.length - actual.length) > allowed) return null
  return editDistance(typed, actual) <= allowed ? 'typo' : null
}

export interface WordMatches {
  matched: string[] // typed words found in the name
  usedTypo: boolean
}

/** Pairs typed words with name words. Each name word can be used only once. */
export function matchWords(typed: string[], name: string[], isKnown: (word: string) => boolean): WordMatches {
  const unused = [...name]
  const result: WordMatches = { matched: [], usedTypo: false }

  for (const word of typed) {
    const canCorrect = !isKnown(word)
    let index = unused.findIndex((actual) => matchWord(word, actual, canCorrect) === 'exact')
    if (index === -1) {
      index = unused.findIndex((actual) => matchWord(word, actual, canCorrect) === 'typo')
      if (index !== -1) result.usedTypo = true
    }
    if (index !== -1) {
      unused.splice(index, 1)
      result.matched.push(word)
    }
  }
  return result
}
