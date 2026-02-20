import { addItem, getAll, getByIndex, putItem } from '../db.js'
import { formatPeriod, getToday } from './date.js'
import {
  calculateDeadlineDate,
  calculateDueDate,
  computeStatus,
  isCycleDueForMonth,
  isLeaseActiveForMonth,
} from './rent.js'

export async function refreshRecordStatus(record) {
  const status = computeStatus(record)
  if (status !== record.status) {
    const updated = {
      ...record,
      status,
      updated_at: new Date().toISOString(),
    }
    await putItem('rentRecords', updated)
    return updated
  }
  return record
}

export async function ensureCurrentMonthRecords() {
  const today = getToday()
  const period = formatPeriod(today)
  const year = today.getFullYear()
  const month = today.getMonth() + 1

  const leases = await getAll('leases')
  for (const lease of leases) {
    if (!isLeaseActiveForMonth(lease, year, month)) continue
    if (!isCycleDueForMonth(lease, year, month)) continue

    const existing = await getByIndex('rentRecords', 'lease_period', [
      lease.lease_id,
      period,
    ])
    if (existing) continue

    const due_date = calculateDueDate(year, month, lease.rent_due_day)
    const deadline_date = calculateDeadlineDate(due_date, lease.grace_days)
    const nowIso = new Date().toISOString()
    const record = {
      lease_id: lease.lease_id,
      period,
      due_date,
      deadline_date,
      amount: Number(lease.rent_amount) || 0,
      paid_amount: 0,
      paid_date: '',
      proof_ref: '',
      notes: '',
      created_at: nowIso,
      updated_at: nowIso,
    }
    record.status = computeStatus(record)
    await addItem('rentRecords', record)
  }
}
