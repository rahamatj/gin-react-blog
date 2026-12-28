// The database stores UTC times as "YYYY-MM-DD HH:MM:SS". Swedish formatting
// keeps that same layout while showing the viewer's local time.
export function formatDateTime(value: string) {
  const date = parseUTC(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('sv-SE')
}

export function formatDate(value: string) {
  const date = parseUTC(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-US', { dateStyle: 'long' })
}

function parseUTC(value: string) {
  return new Date(`${value.replace(' ', 'T')}Z`)
}
