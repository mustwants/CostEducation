export function formatMoney(cents: number, maximumFractionDigits = 0) {
  const safe = Number.isFinite(cents) ? cents : 0
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits }).format(safe / 100)
}

export function formatPercent(basisPoints: number | null) {
  return basisPoints === null || !Number.isFinite(basisPoints) ? '—' : `${(basisPoints / 100).toFixed(1)}%`
}

export function parseDollars(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : null
}
