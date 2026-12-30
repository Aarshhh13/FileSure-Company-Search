// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from '../src/App'
import { companies } from '../src/companies'

const open = (url = '/') =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  )
const cards = () => screen.queryAllByRole('article')

afterEach(cleanup)
// jsdom has no scrolling.
window.scrollTo = () => {}

describe('search page', () => {
  it('shows 20 companies at first, then more', async () => {
    open()
    expect(cards()).toHaveLength(20)
    await userEvent.click(screen.getByRole('button', { name: 'Show more' }))
    expect(cards()).toHaveLength(40)
  })

  it('searches as you type and warns about shared names', async () => {
    open()
    await userEvent.type(screen.getByRole('searchbox'), 'Devgiri Chemicals')
    expect(screen.getAllByText(/5 companies have this name/)).toHaveLength(5)
  })

  it('marks former names', () => {
    open('/?q=Harbourly Electricals')
    expect(screen.getByText('Formerly Harbourly Electricals Private Limited')).toBeTruthy()
    expect(screen.getAllByText('Former name match').length).toBeGreaterThan(0)
  })

  it.each([
    ['Devgri Chemicals', /close spellings/],
    ['Devgiri Shipping', /only some of them/],
    ['U63241UP2023PTC100009', /Did you mean/],
  ])('explains inexact results for "%s"', (query, message) => {
    open(`/?q=${query}`)
    expect(screen.getByText(message)).toBeTruthy()
  })

  it('shows a no-results message', () => {
    open('/?q=Tata Steel')
    expect(screen.getByText('No companies found')).toBeTruthy()
    expect(cards()).toHaveLength(0)
  })

  it('offers to clear filters that hide a match', async () => {
    open('/?q=U63241UP2023PTC100000&state=Delhi')
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(cards()).toHaveLength(1)
  })
})

describe('company page', () => {
  const heading = () => screen.getByRole('heading', { level: 1 }).textContent

  it('gives every CIN its own page', () => {
    for (const company of companies) {
      open(`/company/${company.cin}`)
      expect(heading()).toBe(company.name)
      expect(screen.getByText(company.cin, { selector: 'dd' })).toBeTruthy()
      cleanup()
    }
  }, 60_000)

  it('opens from a result and returns to the same search and filters', async () => {
    open('/?q=Devgiri Chemicals&state=Gujarat')
    const before = cards().length
    await userEvent.click(screen.getByRole('link', { name: /View details.*U53599GJ2003PTC105617/ }))
    expect(screen.getByText('U53599GJ2003PTC105617', { selector: 'dd' })).toBeTruthy()
    await userEvent.click(screen.getByRole('link', { name: 'Back to results' }))
    expect((screen.getByRole('searchbox') as HTMLInputElement).value).toBe('Devgiri Chemicals')
    expect(cards()).toHaveLength(before)
  })

  it('links to another company with the same name', async () => {
    open('/company/U53599GJ2003PTC105617')
    const [other] = screen.getAllByRole('link', { name: 'Devgiri Chemicals Private Limited' })
    await userEvent.click(other)
    expect(screen.queryByText('U53599GJ2003PTC105617', { selector: 'dd' })).toBeNull()
  })

  it.each(['/company/NOPE', '/something-else'])('handles the unknown address %s', (url) => {
    open(url)
    expect(heading()).toBe('Company not found')
  })

  it('ignores unknown filter values in a link', () => {
    open('/?state=Atlantis&status=Gone')
    expect(cards()).toHaveLength(20)
  })
})
