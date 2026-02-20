import {
  addDays,
  formatDate,
  getMonthEndDay,
  getMonthEndDate,
  getMonthStartDate,
  getToday,
  parseDate,
} from './date.js'

export function calculateDueDate(year, month, rentDueDay) {
  const endDay = getMonthEndDay(year, month)
  const day = Math.min(Number(rentDueDay) || 1, endDay)
  return formatDate(new Date(year, month - 1, day))
}

export function calculateDeadlineDate(dueDate, graceDays) {
  const base = parseDate(dueDate)
  if (!base) return ''
  const days = Number(graceDays) || 0
  return formatDate(addDays(base, days))
}

export function computeStatus(record, today = getToday()) {
  const amount = Number(record.amount) || 0
  const paid = Number(record.paid_amount) || 0
  const deadline = parseDate(record.deadline_date)

  if (paid >= amount && amount > 0) return 'PAID'
  if (deadline && today > deadline && paid < amount) return 'OVERDUE'
  if (paid > 0 && paid < amount) return 'PARTIAL'
  return 'UNPAID'
}

export function isLeaseActiveForMonth(lease, year, month) {
  const start = parseDate(lease.start_date)
  const end = parseDate(lease.end_date)
  const monthStart = getMonthStartDate(year, month)
  const monthEnd = getMonthEndDate(year, month)

  if (!start) return false
  if (start > monthEnd) return false
  if (end && end < monthStart) return false
  return true
}

export function isCycleDueForMonth(lease, year, month) {
  const cycle = Number(lease.pay_cycle_months) || 1
  if (cycle <= 1) return true
  const start = parseDate(lease.start_date)
  if (!start) return false
  const diff = (year - start.getFullYear()) * 12 + (month - (start.getMonth() + 1))
  return diff >= 0 && diff % cycle === 0
}
