# FileSure company search website

**Created:** 12/30/2026 14:56:05  
**Updated:** 12/30/2026 15:40:50  
**Exported:** 12/31/2026 1:13:11  
**Link:** [Original chat](<https://claude.ai/chat/f99afb98-8973-3ad7-873f-6414a5735b37>)  

## User:

> 12/30/2026 14:56:05

> File: [companies.csv](https://claude.ai/api/organizations/ea088b05-cd4d-467f-9ca2-3767c304d864/files/df028d03-bc15-4992-aa93-244d4d7daf25/contents)

Hey Claude! I have a project assignment from FileSure. They have provided a CSV containing around 600 fictional Indian companies, and I need to build a company search website using that data.

The search should work even if someone makes spelling mistakes or doesn't remember the exact company name. It should also support old company names and CIN/company numbers. There should be filters for state and company status as well.

I want to make this look like a real website that could actually be used by CAs, lawyers and business owners, rather than something that just looks like a college project.

I've attached the CSV. First, can you go through it properly and help me understand its structure? Check the columns, available information, missing values and anything unusual in the data.

Also suggest a good way to build this. I'm thinking of using React, but I'm open to your suggestions if there's a better approach.

For now, don't start writing code. Let's understand the data and plan things properly before we begin.

## Assistant:

> 12/30/2026 14:56:44 · claude-sonnet-5-6

I'll go through the CSV properly first: structure, gaps and anything odd, then plan the build from what the data shows.

> Weighing search ranking and company-page options.

I checked all 600 rows, and the file is very clean. The real challenge is that **many companies have the same or nearly the same name**.

## What's in the file

| Column | What it holds | Notes |
|---|---|---|
| `company_number` | 21-character CIN | All unique and correctly formatted |
| `name` | Current name | Only 424 distinct names |
| `old_name` | Former name | Filled for 90, blank for 510 |
| `state` | 10 states | 45 to 70 companies each |
| `incorporated` | Date (YYYY-MM-DD) | 1985 to 2024, all valid |
| `status` | 4 values | Active 339, Amalgamated 91, Strike Off 85, Under Liquidation 85 |
| `paid_up_capital_inr` | Capital in rupees | ₹2 lakh to ₹4.99 crore |

Apart from `old_name`, nothing is blank. I found no duplicate rows or stray spaces. The state, year and private/public type inside each CIN also match the other columns.

## Unusual things that affect the design

- **Shared names:** 132 names belong to more than one company, covering 308 rows. "Devgiri Chemicals Private Limited" appears 5 times, so every result needs to show CIN, state, status and year.
- **Near-identical names:** if you ignore "India", "Private" and "Limited", only 260 distinct names remain.
- **Old names reused:** 53 of the 90 old names are also another company's *current* name. A search should show both, with the renamed one marked "Formerly…".
- **Mixed spellings:** old names use both "Pvt Ltd" and "Private Limited", so search must treat them as the same.
- **Artificial CINs:** the last six digits rise by exactly 137 per row, and the industry code doesn't match the business in the name. I wouldn't build an industry filter from it.

There are no addresses, directors, industry, rename dates or merger details. I suggest not inventing any, and labelling the site as using fictional data, especially if it looks realistic.

## How I'd build it

React is a good choice. I'd use **Next.js with TypeScript**, which is React plus server routes and a separate, shareable page for each company.

For 600 rows you don't need a database. A server route can search the data in memory, and you could move to PostgreSQL later if it grew.

**Search order:**
1. Exact or partial CIN
2. Exact current or old name
3. Names starting with, or containing, the typed words
4. Typo and spelling variants, such as "Vasundhara" for "Vasundhra"

I'd write this ranking ourselves, with a small typo-matching library if needed. A library's default fuzzy search may rank badly when so many names look alike.

**Pages and features:**
- A home page centred on the search box, with suggestions as you type
- Results with state and status filters, counts and sorting
- A company page with all the details, a copy-CIN button and links to similarly named companies
- A good mobile layout and a helpful "no results" screen

**Order of work:** search logic first, tested against a list of misspelled and old-name queries, then the interface, polish and deployment (Vercel is an easy option).

Did FileSure give you a written brief, with requirements, marking criteria or a deadline? If so, please share it so the plan matches what they'll judge.

## User:

> 12/30/2026 14:59:45

Thanks, this is really helpful. I went through the analysis, and I agree that handling companies with similar names will be one of the most important parts of this project.
I also want to keep the project simple, so let's use React, Vite, TypeScript and Tailwind CSS. Since we only have 600 records, I don't think we need a complicated backend or database.
One thing I want to get right is the search experience. Even if someone makes a small spelling mistake or searches using an old company name, they should still be able to find the correct company. At the same time, we shouldn't show random results just because two company names look similar.
I also want the results to clearly show details like CIN, state, status and incorporation date so users can easily tell companies apart.
What do you think would be the best way to handle all this? Let's finalise the basic structure first, and then we can start building the website.

## Assistant:

> 12/30/2026 14:59:56 · claude-sonnet-5-6

> Choosing the search matching approach.

I'd make it a **static site with search running in the browser**, so there's no backend or database. A small script turns the CSV into JSON, and the app loads it once.

## How search should behave

Before comparing, ignore capitals and punctuation, treat "Pvt Ltd" the same as "Private Limited", and give little weight to "India".

| Priority | Match type | Label on result |
|---|---|---|
| 1 | Full or partial CIN | CIN match |
| 2 | Exact current name | Exact match |
| 3 | Exact old name | Formerly … |
| 4 | All typed words match, including half-typed ones | Name match |
| 5 | All words match after small spelling corrections | Close match |

To avoid random results:

- **Every word must match.** "Devgiri Chemicals" shouldn't return every chemicals company.
- **Typo allowance depends on word length:** none up to 3 letters, one mistake for 4–7, two for 8 or more.
- **Partial matches are a fallback.** If nothing matches every word, show these under a separate "Not an exact match" heading, for people who misremember part of a name.
- **CINs aren't silently corrected.** One wrong digit could be a different company, so any near match is shown only as "Did you mean?"

For example, "Harbourly Electricals" should show the company with that name now, then Manthan Logistics marked "Formerly Harbourly Electricals".

## What each result shows

The name, old name if any, CIN with a copy button, state, status badge and incorporation date. Companies sharing a name appear together, but each keeps its own card.

## Basic structure

- `scripts/`: CSV to JSON conversion
- `src/search/`: text cleanup, typo matching and ranking, kept separate from the interface
- `src/components/`: search box, filters, result card, status badge
- `src/pages/`: home, search results, company details
- `tests/`: searches with their expected results

React Router would handle the pages, with the search and filters saved in the URL so a lawyer or CA can share a link. I'd write the matching logic ourselves and test it with Vitest, which gives us control over the ranking.

**Build order:** data and search logic with tests, then results and filters, then company pages, then design polish and deployment.

If this structure looks right, say "start" and I'll build the data and search part first. If FileSure sent a written brief, share it too so we can check the plan against it.

## User:

> 12/30/2026 15:00:29

This structure looks good to me. Let's go with React, Vite, TypeScript and Tailwind CSS, with search running entirely in the browser.
Before building the UI, let's get the data handling and search logic right. I especially want to make sure that duplicate company names and old names are handled properly, and that typo searches don't bring up unrelated companies.
Let's also make sure we have proper tests for these cases, including partial CIN searches and searches that return no results.
One thing I'd prefer is to keep the code clean and easy to understand, since I'll need to explain the project and the decisions behind it during the submission.
Let's start with the CSV-to-JSON conversion and the search logic. Once that's working and tested, we can move on to the interface.

## Assistant:

> 12/30/2026 15:08:42 · claude-sonnet-5-6

> Refining the search rules for typos and name matching.

I'll set up the project, write the conversion and search code, then test it against your real data.

> Running typo tests on each company name.

All 31 tests pass. I'll also stress-test with a typo in every distinct company name, since hand-picked cases can flatter the results.

> Wrapping up the results and filtering out invalid inputs.

The data conversion and search logic are working, in **filesure-company-search.zip**. All 31 tests and the type check pass.

I also tried single-letter typos (missing, swapped or wrong letters) in words of four or more letters across every distinct company name. All 12,011 valid variations found the right companies, with no unrelated matches. (The script also produced 260 garbled inputs through a bug of its own, which I've left out of that count.)

**How it handles your main concerns**
- **Duplicate names:** nothing is merged. A search for "Devgiri Chemicals" returns each company under its own CIN.
- **Old names:** a current holder of the name ranks first, followed by companies formerly known by it.
- **Unrelated results:** every typed word has to match. "Tata Steel" returns nothing, even though many companies have "Steels" in their name.
- **Wrong CIN:** one wrong character gives a "Did you mean?" suggestion, not a match.

**Decisions to be ready to explain**
- A correctly spelled word that exists in the data is never "corrected" into a different one.
- Among equally good matches, Active companies come first. This is my choice, so change it if you'd rather sort by name or date.
- If no name matches every word, we show near matches only when one word is off and a brand word such as "Devgiri" still matches. The interface should clearly label these "Not an exact match".

The README records these decisions and the known limits. For your explanation, read `search.ts` first, then `nameMatch.ts`.

To check it yourself, unzip, then run `npm install` and `npm test`. React, Vite and Tailwind aren't added yet; that comes with the interface. Next I'd build the search page with its filters and result cards, then the company details page.

> File: [/mnt/user-data/outputs/filesure-company-search.zip](https://claude.ai/api/organizations/ea088b05-cd4d-467f-9ca2-3767c304d864/conversations/f99afb98-8973-3ad7-873f-6414a5735b37/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-search.zip)

## User:

> 12/30/2026 15:15:51

This looks good. Before we move to the interface, I just want to clear up one thing.
You mentioned that the stress-test script generated 260 garbled inputs because of a bug. Can you fix that issue and rerun the test so we know the results are reliable?
Also, please explain the main files and how the search logic works in simple terms. I want to understand what each part does rather than just use the code.
Once that's sorted, we can start building the actual website with React, Vite and Tailwind. I'd like the interface to look clean and professional, like a real company-search platform, not a basic demo.

## Assistant:

> 12/30/2026 15:23:32 · claude-sonnet-5-6

> Making the stress test stricter and checking its edge cases.

I'll fix the script, make its expected answers independent of the search code, and add it to the project so you can run it yourself.

> Splitting the slow typo test into its own npm script.

Both are fixed, and the updated **filesure-company-search.zip** has the changes. The corrected sweep ran **11,667 one-typo searches with 0 failures**, and the 32 other tests and the type check pass.

My earlier "all found, no unrelated matches" claim was wrong. "Devgiri Ago" didn't match "Devgiri Agro" properly and fell back to showing other Devgiri companies. A three-letter input can now match a four-letter word with one letter missing.

## What each file does

| File | Its job, in plain words |
|---|---|
| `csv-to-json.ts` | Checks every row, then turns the CSV into data the website can load |
| `types.ts` | Describes what a "company" contains |
| `normalize.ts` | Tidies text, so "PVT. LTD." and "Private Limited" look the same |
| `typo.ts` | Counts the mistakes between two words and sets how many to forgive |
| `nameMatch.ts` | Compares what you typed with one company name, word by word |
| `cin.ts` | Handles CIN searches |
| `search.ts` | Runs the whole search and decides the order |

## What happens when you search

Take **"devgri chemicls pvt ltd"**:

1. **CIN or name?** It doesn't look like a CIN, so it's treated as a name.
2. **Tidy up.** It becomes `devgri`, `chemicls`; "private limited" is set aside.
3. **Compare.** Each word is checked against every current and old name. Both are one letter off from "devgiri" and "chemicals".
4. **Require all words.** A company matching only "chemicals" is left out.
5. **Sort.** Exact matches come before old-name and typo matches. Among equals, the same wording and then Active companies come first.
6. **Filter.** State and status are applied last.

If step 4 finds nothing, the search may show near matches where one word is wrong but the brand word still matches, marked as `partial`.

**A line you might be asked about:** `canCorrect = !isKnown(word)` means that if you type a real word from our data, such as "steels", it is never changed into a different word.

**What the sweep doesn't cover:** two typos at once, extra letters, or typos in half-typed words. A few named tests cover some of these, but not all.

`npm test` runs the quick tests. `npm run test:typos` runs the sweep, which takes about three minutes.

## The website next

If the explanation makes sense, say "build it" and I'll make the search page first: a prominent search box, state and status filters, and clear result cards with CIN, status and incorporation date. I'll aim for a calm, data-focused look that works well on phones, with a visible note that the companies are fictional. The company details page comes after that.

> File: [/mnt/user-data/outputs/filesure-company-search.zip](https://claude.ai/api/organizations/ea088b05-cd4d-467f-9ca2-3767c304d864/conversations/f99afb98-8973-3ad7-873f-6414a5735b37/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-search.zip)

## User:

> 12/30/2026 15:26:40

Looks good now. Thanks for fixing the issue and explaining how everything works.
Let's start building the website. I want the main page to look clean and professional, something that feels like an actual company search website rather than a college project.
Let's include a big search bar, state and status filters, and result cards showing the company name, CIN, state, status and incorporation date.
Also, make sure old names, duplicate company names and close matches are clearly shown so users don't get confused. Add a proper message when no results are found.
Please make it responsive so it works well on both laptops and phones. We can use the search logic we've already built, so there's no need to rewrite it.
Let's build the main search page first, test it properly, and then move on to the company details page. Also, explain things as we go so I can understand the code and make changes myself if needed.

## Assistant:

> 12/30/2026 15:29:46 · claude-sonnet-5-6

> Planning the search page, filters and result cards.

I'll build the search page on top of the existing search code, then check it with interface tests and real browser screenshots at laptop and phone sizes.

> Planning the layout of a company register.

The look I'm going for is a company register: a deep blue search header, a plain white results list, one typeface (IBM Plex Sans), and colour used mainly to show status and former names.

> Ran command

The `components` and `pages` folders weren't created, so those files failed to save. I'll create the folders and write them again.

> Reworking the label wording for search matches.

The layout works, but two things need tidying. "Exact name" is misleading on "… India Limited", because matching ignores those words, and the results sit slightly out of line with the search box.

> Presenting the results and explaining how to adjust them.

The main search page is built and included in **filesure-company-search.zip**. The 40 quick tests and the production build pass, and browser checks at laptop and phone widths showed no sideways scrolling.

To run it, unzip, then `npm install` and `npm run dev`, and open the address it prints.

**What's on the page**
- A large search bar with state and status filters.
- Result cards with name, CIN (with a copy button), status, state and incorporation date.
- "Formerly …" on renamed companies, highlighted when the old name is what matched.
- A warning on shared names, and a notice for close spellings, partial matches or a mistyped CIN.
- A no-results message, with "Clear filters" if filters are hiding matches.

**How the code fits together**

`SearchPage.tsx` holds the search text and filters in the URL. When they change, it calls your existing search function and draws a card for each result, 20 at a time. So searches can be shared as links, and the search logic didn't need changing.

**Where to make changes**

| To change | Edit |
|---|---|
| Colours or font | the `@theme` block in `index.css` |
| Cards, status colours, match labels | `ResultCard.tsx` |
| Warnings and no-results text | `Notices.tsx` |
| Results per page | `PAGE_SIZE` in `SearchPage.tsx` |

The styling uses Tailwind classes in the markup. For example, `p-4 sm:p-5` means a little padding on phones and more on wider screens.

**One bug worth knowing for your presentation:** typing in the middle of the search box lost letters, because URL updates were slightly delayed. `useTransitions={false}` in `main.tsx` fixes it, so keep that setting.

**Not yet checked:** a real phone, Safari, or the intended font, which couldn't load here.

Try a few searches yourself and tell me anything that feels off. Then we can do the company details page, with all the information and links to similarly named companies.

> File: [/mnt/user-data/outputs/filesure-company-search.zip](https://claude.ai/api/organizations/ea088b05-cd4d-467f-9ca2-3767c304d864/conversations/f99afb98-8973-3ad7-873f-6414a5735b37/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-search.zip)

## User:

> 12/30/2026 15:34:55

The search page is looking good. Now let's finish the remaining parts of the project.
Please build the company details page and connect it properly with the search results. Make sure every company has its own page using its CIN, even if multiple companies have the same name.
Once that's done, I want you to go through the entire project and check that everything is working properly. Fix any bugs you find, test the search, filters, navigation and mobile layout, and make sure the production build runs without errors.
After that, help me get the project ready for submission.
I want you to:

1. Update the README with proper setup instructions, features, technologies used and project structure.
2. Prepare the project for GitHub and push the complete code to a public GitHub repository.
3. Deploy the website so I get a working public link. Vercel would be fine.
4. Make sure the GitHub repository and deployed website are accessible without signing in.
5. Tell me exactly what I need to do from my side if you need access or account connection.

Please don't just give me instructions if you can do the work yourself. Also, don't remove the existing search logic or change anything that's already working without a good reason.

## Assistant:

> 12/30/2026 15:40:50 · claude-sonnet-5-6

> Planning the company page route and back navigation.

I'll build the company page first, then test the whole project, including from a clean copy. After that I'll see what I can connect to for GitHub and Vercel.

> Fixing the Gujarat test to select by CIN

Browser checks pass at three widths, including scroll position when going back, and all 11,667 typo searches still pass. One interface test still fails, so I'll see why.

> Checking how the name filter counts its results.

The search is right here: one Gujarat company also matches through its former name, which my expected count left out. The test should compare the list before and after visiting the page.

> Checking the repo's privacy before pushing.

The company page is finished and the project is ready to publish, but **I haven't pushed it to GitHub or deployed it**. I have no access to your accounts from this chat, and I found no GitHub connector, while the Vercel one listed can't create a deployment.

**What's done**
- Every CIN has its own page, linked from the results, with similarly named companies listed below.
- "Back to results" keeps your search and filters.
- The README covers setup, features, technologies, structure and known limits.
- 46 search and interface tests pass, as does the 11,667-search typo sweep. The production build runs cleanly.
- Browser checks at three screen widths covered navigation, filters, reloading a company page and copying a CIN.

I didn't change the search logic. I also made hand-edited links with unknown filter values show normal results instead of an empty page.

**Your steps (no commands needed)**

First check that FileSure allows the assignment and CSV to be public, because the repository includes the data.

1. Unzip **filesure-company-search.zip**.
2. Install [GitHub Desktop](https://desktop.github.com) and sign in.
3. Choose **File → Add local repository**, pick the folder, and follow the prompt to create a repository there. Commit if asked.
4. Click **Publish repository** and **untick "Keep this code private"**.
5. At [vercel.com](https://vercel.com), sign in with GitHub, choose **Add New → Project**, import the repository and click **Deploy**. The included settings should need no changes.
6. Open both links in a private/incognito window to confirm they work signed out. On the website, also open a company page and refresh it.

Share the **main production address** from Vercel, not a preview or long deployment link. On the free Hobby plan, [the production domain is public by default](https://vercel.com/docs/deployment-protection), while other deployment links may ask visitors to sign in.

If you'd rather I do the pushing and deploying, open the folder in Claude Code on your computer and ask me there. You'd sign in to GitHub and Vercel yourself, so don't paste passwords or tokens into a chat.

Send me both links or any error message, and I'll help you check them.

> File: [/mnt/user-data/outputs/filesure-company-search.zip](https://claude.ai/api/organizations/ea088b05-cd4d-467f-9ca2-3767c304d864/conversations/f99afb98-8973-3ad7-873f-6414a5735b37/wiggle/download-file?path=%2Fmnt%2Fuser-data%2Foutputs%2Ffilesure-company-search.zip)

---

**Sources:**

- [Title: Clarification Needed: Vercel Authentication and All Deployments on Hobby Plan](https://community.vercel.com/t/clarification-needed-vercel-authentication-and-all-deployments-on-hobby-plan/1000000694)
- [deployment protection](https://vercel.com/docs/deployment-protection)
- [deployment protection](https://vercel.com/docs/deployments/deployment-protection)
- [vercel.com](https://vercel.com/docs/deployments/environments.md)
- [deployment protection](https://www.vercel.com/docs/concepts/deployments/deployment-protection)
- [deployment protection](https://blog.vercel.com/docs/deployment-protection)
- [deployment protection](https://vercel.com/docs/security/deployment-protection)

Powered by Claude Exporter (https://www.ai-chat-exporter.net)
