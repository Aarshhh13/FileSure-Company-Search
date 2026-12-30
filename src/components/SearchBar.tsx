interface Props {
  value: string
  onChange: (value: string) => void
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div>
      <label htmlFor="search" className="mb-2 block text-sm text-blue-100">
        Company name, former name or CIN
      </label>
      <input
        id="search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="e.g. Devgiri Chemicals"
        autoComplete="off"
        spellCheck={false}
        className="w-full rounded-lg bg-white px-4 py-4 text-lg text-ink shadow-lg outline-none focus:ring-4 focus:ring-blue-400"
      />
    </div>
  )
}
