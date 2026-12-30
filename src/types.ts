export const STATUSES = ['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation'] as const
export type Status = (typeof STATUSES)[number]

export interface Company {
  cin: string
  name: string
  oldName: string | null
  state: string
  incorporated: string // YYYY-MM-DD
  status: Status
  paidUpCapital: number // rupees
}
