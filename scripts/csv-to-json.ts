// Converts data/companies.csv to src/data/companies.json.
// Stops with an error on bad data, so problems never reach the website.
import { readFileSync, writeFileSync } from 'node:fs'
import Papa from 'papaparse'
import { STATUSES, type Company, type Status } from '../src/types'

const CIN_PATTERN = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/

const { data: rows, errors } = Papa.parse<Record<string, string>>(
  readFileSync('data/companies.csv', 'utf8'),
  { header: true, skipEmptyLines: true },
)
if (errors.length > 0) throw new Error(`CSV error: ${errors[0].message}`)

const seenCins = new Set<string>()

const companies: Company[] = rows.map((row, index) => {
  const fail = (reason: string): never => {
    throw new Error(`Row ${index + 2}: ${reason}`)
  }
  const get = (column: string) => row[column]?.trim() ?? fail(`missing column ${column}`)
  const required = (column: string) => get(column) || fail(`${column} is empty`)

  const cin = required('company_number')
  if (!CIN_PATTERN.test(cin)) fail(`invalid CIN ${cin}`)
  if (seenCins.has(cin)) fail(`duplicate CIN ${cin}`)
  seenCins.add(cin)

  const status = required('status') as Status
  if (!STATUSES.includes(status)) fail(`unknown status ${status}`)

  const incorporated = required('incorporated')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(incorporated)) fail(`invalid date ${incorporated}`)

  const paidUpCapital = Number(required('paid_up_capital_inr'))
  if (!Number.isFinite(paidUpCapital)) fail('capital is not a number')

  return {
    cin,
    name: required('name'),
    oldName: get('old_name') || null,
    state: required('state'),
    incorporated,
    status,
    paidUpCapital,
  }
})

writeFileSync('src/data/companies.json', JSON.stringify(companies))
console.log(`Wrote ${companies.length} companies`)
