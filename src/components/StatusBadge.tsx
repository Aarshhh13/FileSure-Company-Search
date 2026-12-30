import type { Status } from '../types'

const STYLES: Record<Status, string> = {
  Active: 'bg-green-100 text-green-900',
  Amalgamated: 'bg-violet-100 text-violet-900',
  'Strike Off': 'bg-red-100 text-red-900',
  'Under Liquidation': 'bg-amber-100 text-amber-900',
}

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`rounded px-2 py-1 text-sm font-medium ${STYLES[status]}`}>{status}</span>
}
