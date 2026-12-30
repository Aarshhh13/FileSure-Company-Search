import { states } from '../companies'
import { STATUSES } from '../types'

interface Props {
  state: string
  status: string
  onChange: (key: 'state' | 'status', value: string) => void
}

export function Filters({ state, status, onChange }: Props) {
  const fields = [
    { key: 'state', label: 'State', value: state, all: 'All states', options: states },
    { key: 'status', label: 'Status', value: status, all: 'All statuses', options: STATUSES },
  ] as const

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex">
      {fields.map((field) => (
        <label key={field.key} className="text-sm text-muted">
          {field.label}
          <select
            value={field.value}
            onChange={(event) => onChange(field.key, event.target.value)}
            className="mt-1 block w-full rounded-md border border-line bg-white px-3 py-2 text-base text-ink sm:w-52"
          >
            <option value="">{field.all}</option>
            {field.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      ))}
    </div>
  )
}
