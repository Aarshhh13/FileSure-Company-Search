# Company Search

A search website for about 600 **fictional** Indian companies, built as a project assignment.

## Features
- Search by current name, former name, or full or partial CIN
- Forgives small spelling mistakes without returning unrelated companies
- Keeps companies with identical names separate, with a warning on each
- Filters by state and status; searches can be shared as links
- A page for every company (`/company/<CIN>`) with links to similarly named ones
- Works on laptops and phones

## Technologies
React, TypeScript, Vite, Tailwind CSS, React Router, Vitest and Testing Library. Search runs in the browser, with no backend or database.

## Setup
Requires Node.js 22.22.2 or newer.

```bash
npm install
npm run dev          # local development
npm test             # search and interface tests
npm run test:typos   # one typo in every distinct name (a few minutes)
npm run build        # type check and production build
npm run preview      # serve the production build
```

## Project structure
```
data/companies.csv       source data
scripts/csv-to-json.ts   validates the CSV and writes JSON
src/search/              search logic, independent of the interface
  normalize.ts           text cleanup
  typo.ts                how many mistakes are forgiven
  nameMatch.ts           word-by-word matching
  cin.ts                 CIN search and suggestions
  search.ts              ranking, fallback and filters
src/pages/               search page and company page
src/components/          search bar, filters, cards, badges, notices
src/companies.ts         loads data; finds similar companies
tests/                   search, typo and interface tests
vercel.json              sends every address to the app
```

## How search decides
- Order: CIN, exact name, exact former name, name containing the words, then close spellings.
- **Every typed word must match**, so sharing an industry word is not enough.
- A correctly spelled word from the data is never "corrected" into another.
- Words up to 3 letters get no typo allowance, 4 to 7 get one mistake, 8 or more get two. Exception: 3 typed letters may match a 4-letter word with one letter missing.
- Partial matches appear only if nothing matches fully, just one word is missing, and a brand (first) word matches. They are labelled.
- A wrong CIN is only suggested, never presented as a match.
- Filters are applied last.

## Data notes
- 90 companies have a former name; many of those are another company's current name, so both are shown.
- Company type (private or public) is read from the CIN.

## Known limits
- Two or more mistakes in a short word, or a mistake in a half-typed word, may not match.
- Matching is by spelling, not sound.
- All data is downloaded to the browser, which suits this size but not millions of records.
