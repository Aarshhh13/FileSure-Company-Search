// UTC stops the date shifting by a day in some time zones.
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' })
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

export const formatDate = (isoDate: string) => date.format(new Date(isoDate))
export const formatRupees = (amount: number) => rupees.format(amount)
