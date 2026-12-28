// The database stores UTC times as "YYYY-MM-DD HH:MM:SS". Swedish formatting
// keeps that same layout while showing the viewer's local time.
export function formatDateTime(value: string) {
  const date = new Date(`${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('sv-SE')
}
