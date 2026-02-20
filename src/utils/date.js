export function pad(num) {
  return String(num).padStart(2, '0')
}

export function formatDate(date) {
  if (!date) return ''
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  return `${year}-${month}-${day}`
}

export function formatPeriod(date) {
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  return `${year}-${month}`
}

export function parseDate(value) {
  if (!value) return null
  if (/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number)
    return new Date(year, month - 1, day)
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date
}

export function addDays(date, days) {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

export function getMonthEndDate(year, month) {
  return new Date(year, month, 0)
}

export function getMonthStartDate(year, month) {
  return new Date(year, month - 1, 1)
}

export function getMonthEndDay(year, month) {
  return getMonthEndDate(year, month).getDate()
}

export function getToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

export function parsePeriod(period) {
  if (!period) return null
  const [yearStr, monthStr] = period.split('-')
  const year = Number(yearStr)
  const month = Number(monthStr)
  if (!year || !month) return null
  return { year, month }
}
