const crc = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
})

export const formatCRC = (n: number) => crc.format(n)

export const formatDigits = (n: number) =>
  new Intl.NumberFormat('es-CR', { maximumFractionDigits: 0 }).format(n)

function parseISO(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d || 1)
}

export function formatDate(date: string, withYear = false) {
  return new Intl.DateTimeFormat('es-CR', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(parseISO(date))
}

export function formatMonth(monthKey: string) {
  const label = new Intl.DateTimeFormat('es-CR', {
    month: 'long',
    year: 'numeric',
  }).format(parseISO(`${monthKey}-01`))
  return label.charAt(0).toUpperCase() + label.slice(1)
}

export function todayISO() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function dayBefore(date: string) {
  const d = parseISO(date)
  d.setDate(d.getDate() - 1)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
