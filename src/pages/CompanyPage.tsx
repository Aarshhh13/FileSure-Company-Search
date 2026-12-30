import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { findCompany, similarCompanies } from '../companies'
import { CopyButton } from '../components/CopyButton'
import { Footer } from '../components/Footer'
import { StatusBadge } from '../components/StatusBadge'
import { formatDate, formatRupees } from '../format'

export function CompanyPage() {
  const { cin = '' } = useParams()
  const company = findCompany(cin)
  // Set by the search results, so "Back" returns to the same search and filters.
  const { state } = useLocation()
  const searchParams: string = state?.search ?? ''

  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = company ? `${company.name} (${company.cin})` : 'Company not found'
    return () => {
      document.title = 'Company Search'
    }
  }, [company])

  const similar = company ? similarCompanies(company) : []

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-navy px-4 py-4">
        <div className="mx-auto max-w-3xl">
          <Link to="/" className="text-lg font-semibold text-white">
            Company Search
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[50rem] flex-1 space-y-6 px-4 py-6">
        <Link to={{ pathname: '/', search: searchParams }} className="text-accent hover:underline">
          {searchParams ? 'Back to results' : 'Back to search'}
        </Link>

        {!company ? (
          <div>
            <h1 className="text-2xl font-semibold text-navy">Company not found</h1>
            <p className="mt-2 text-muted">No company has this address. Check the CIN or search by name.</p>
          </div>
        ) : (
          <>
            <article className="rounded-lg border border-line bg-white p-5 sm:p-7">
              <StatusBadge status={company.status} />
              <h1 className="mt-3 text-2xl font-semibold text-navy sm:text-3xl">{company.name}</h1>
              {company.oldName && <p className="mt-1 text-muted">Formerly {company.oldName}</p>}

              <dl className="mt-5 divide-y divide-line border-t border-line">
                {[
                  ['CIN', company.cin],
                  ['Status', company.status],
                  ['State', company.state],
                  ['Incorporated', formatDate(company.incorporated)],
                  // The fifth block of a CIN says whether the company is private or public.
                  ['Company type', company.cin.slice(12, 15) === 'PLC' ? 'Public limited' : 'Private limited'],
                  ['Paid-up capital', formatRupees(company.paidUpCapital)],
                ].map(([label, value]) => (
                  <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-medium break-all">
                      {value} {label === 'CIN' && <CopyButton key={company.cin} cin={company.cin} />}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            {similar.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-navy">Companies with similar names ({similar.length})</h2>
                <p className="text-sm text-muted">These are separate companies. Check the CIN.</p>
                <ul className="mt-3 divide-y divide-line rounded-lg border border-line bg-white">
                  {similar.map((other) => (
                    <li key={other.cin} className="p-4">
                      <Link to={`/company/${other.cin}`} state={state} className="font-medium text-accent hover:underline">
                        {other.name}
                      </Link>
                      {other.oldName && <p className="text-sm text-muted">Formerly {other.oldName}</p>}
                      <p className="text-sm break-all">{other.cin}</p>
                      <p className="text-sm text-muted">
                        {other.state}, {other.status}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
