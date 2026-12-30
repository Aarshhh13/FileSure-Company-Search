import { Route, Routes } from 'react-router'
import { CompanyPage } from './pages/CompanyPage'
import { SearchPage } from './pages/SearchPage'

export function App() {
  return (
    <Routes>
      <Route path="/" element={<SearchPage />} />
      <Route path="/company/:cin" element={<CompanyPage />} />
      {/* Any other address shows the "Company not found" page. */}
      <Route path="*" element={<CompanyPage />} />
    </Routes>
  )
}
