import { describe, expect, it } from 'vitest'
import data from '../src/data/companies.json'
import { createSearch } from '../src/search/search'
import type { Company } from '../src/types'

const companies = data as Company[]
const search = createSearch(companies)
const cins = (query: string) => search(query).results.map((r) => r.company.cin).sort()
const cinsWhere = (test: (c: Company) => boolean) => companies.filter(test).map((c) => c.cin).sort()

describe('data', () => {
  it('keeps every company', () => expect(companies).toHaveLength(600))
})

describe('duplicate names', () => {
  it('returns every company sharing a name, each separately', () => {
    const results = search('Devgiri Chemicals Private Limited').results
    const exact = results.filter((r) => r.company.name === 'Devgiri Chemicals Private Limited')
    expect(exact).toHaveLength(5)
    expect(new Set(exact.map((r) => r.company.cin)).size).toBe(5)
  })

  it('ranks the same legal wording first', () => {
    expect(search('Aarohan Agro Limited').results[0].company.name).toBe('Aarohan Agro Limited')
    expect(search('Aarohan Agro Pvt Ltd').results[0].company.name).toBe('Aarohan Agro Private Limited')
  })

  it('every company can be found by its own name', () => {
    for (const company of companies) expect(cins(company.name)).toContain(company.cin)
  })
})

describe('old names', () => {
  it('every renamed company can be found by its old name', () => {
    for (const company of companies.filter((c) => c.oldName)) {
      expect(cins(company.oldName!)).toContain(company.cin)
    }
  })

  it('shows the current holder first, then the renamed company', () => {
    const results = search('Harbourly Electricals Private Limited').results
    expect(results[0]).toMatchObject({ matchType: 'exact-name', company: { cin: 'U78609RJ2019PTC145210' } })
    expect(results).toContainEqual(
      expect.objectContaining({
        matchType: 'exact-old-name',
        company: expect.objectContaining({ name: 'Manthan Logistics Private Limited' }),
      }),
    )
  })
})

describe('spelling mistakes', () => {
  const expected = cins('Devgiri Chemicals')

  it.each(['Devgri Chemicals', 'Devgiri Chemcials', 'devgiri chemicls pvt ltd', 'Devgiri Chemicals Privte Limted'])(
    'finds the right companies for "%s"',
    (query) => expect(cins(query)).toEqual(expected),
  )

  it('forgives a missed letter in a four-letter word', () => {
    expect(search('Devgiri Ago')).toEqual(search('Devgiri Ago Pvt Ltd'))
    expect(cins('Devgiri Ago')).toEqual(cins('Devgiri Agro'))
  })

  it('handles extra letters and split words', () => {
    expect(cins('Vasundhara Chemicals')).toEqual(cins('Vasundhra Chemicals'))
    expect(cins('Lotus Field Electricals')).toEqual(cins('Lotusfield Electricals'))
  })

  it('works while the name is half typed', () => {
    expect(cins('devgiri chem')).toEqual(expected)
    expect(cins('devgiri chemicals priv')).toEqual(expected)
  })

  it('never returns a different brand or industry', () => {
    for (const { company } of search('Devgri Chemicals').results) {
      expect(`${company.name} ${company.oldName}`).toMatch(/Devgiri Chemicals/)
    }
  })

  it.each(['Tata Steel', 'Reliance Industries', 'Zomato', 'qwerty', 'private limited', '!!!'])(
    'returns nothing for "%s"',
    (query) => expect(search(query)).toEqual({ kind: 'none', results: [] }),
  )
})

describe('partial name matches', () => {
  it('labels them and keeps the brand word', () => {
    const response = search('Devgiri Shipping')
    expect(response.kind).toBe('partial')
    for (const { company } of response.results) {
      expect(`${company.name} ${company.oldName}`).toContain('Devgiri')
    }
  })
})

describe('CIN search', () => {
  const cin = 'U63241UP2023PTC100000'

  it('finds a full CIN, ignoring case, spaces and hyphens', () => {
    expect(cins(cin)).toEqual([cin])
    expect(cins(' u63241-up 2023 ptc 100000 ')).toEqual([cin])
  })

  it.each(['100000', 'PTC100000', 'UP2023PTC', 'U63241'])('finds partial CIN "%s"', (part) => {
    const found = cins(part)
    expect(found).toContain(cin)
    expect(found).toEqual(cinsWhere((c) => c.cin.includes(part)))
  })

  it('suggests, without claiming a match, when one character is wrong', () => {
    const response = search('U63241UP2023PTC100009')
    expect(response.kind).toBe('suggestions')
    expect(response.results.map((r) => r.company.cin)).toEqual([cin])
  })

  it.each(['999999', '123', 'U00000XX0000PTC000000'])('returns nothing for "%s"', (query) => {
    expect(search(query).kind).toBe('none')
  })
})

describe('filters', () => {
  it('combines state and status', () => {
    const { results } = search('', { state: 'Delhi', status: 'Active' })
    expect(results.map((r) => r.company.cin).sort()).toEqual(
      cinsWhere((c) => c.state === 'Delhi' && c.status === 'Active'),
    )
  })

  it('does not fall back to unrelated results when filters remove everything', () => {
    expect(search('U63241UP2023PTC100000', { state: 'Delhi' })).toEqual({ kind: 'none', results: [] })
  })
})
