import { useEffect, useMemo, useState } from 'react'
import { getAll, getDb, putItem } from '../db.js'
import { formatDate, formatPeriod, getToday } from '../utils/date.js'
import { ensureCurrentMonthRecords, refreshRecordStatus } from '../utils/records.js'
import { computeStatus } from '../utils/rent.js'

const STATUS_LABELS = {
  UNPAID: '未收',
  PARTIAL: '部分',
  PAID: '已收',
  OVERDUE: '逾期',
}

function statusClass(status) {
  return `badge ${status?.toLowerCase()}`
}

export default function Bills() {
  const [records, setRecords] = useState([])
  const [leases, setLeases] = useState([])
  const [properties, setProperties] = useState([])
  const [tenants, setTenants] = useState([])
  const [period, setPeriod] = useState(formatPeriod(getToday()))
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [paidMap, setPaidMap] = useState({})

  const load = async () => {
    setLoading(true)
    await ensureCurrentMonthRecords()
    const [recordsRaw, leasesRaw, propertiesRaw, tenantsRaw] =
      await Promise.all([
        getAll('rentRecords'),
        getAll('leases'),
        getAll('properties'),
        getAll('tenants'),
      ])
    const updatedRecords = await Promise.all(
      recordsRaw.map((record) => refreshRecordStatus(record))
    )
    setRecords(updatedRecords)
    setLeases(leasesRaw)
    setProperties(propertiesRaw)
    setTenants(tenantsRaw)
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const propertyMap = useMemo(() => {
    return new Map(properties.map((p) => [p.property_id, p]))
  }, [properties])

  const tenantMap = useMemo(() => {
    return new Map(tenants.map((t) => [t.tenant_id, t]))
  }, [tenants])

  const leaseMap = useMemo(() => {
    return new Map(leases.map((l) => [l.lease_id, l]))
  }, [leases])

  const filtered = records.filter((record) => {
    if (record.period !== period) return false
    if (statusFilter === 'ALL') return true
    return record.status === statusFilter
  })

  const handlePaidChange = (recordId, value) => {
    setPaidMap((prev) => ({ ...prev, [recordId]: value }))
  }

  const handleSavePayment = async (record) => {
    const paidValue = Number(paidMap[record.record_id])
    const paidAmount = Number.isNaN(paidValue)
      ? Number(record.paid_amount || 0)
      : paidValue
    const today = new Date()
    const updated = {
      ...record,
      paid_amount: paidAmount,
      paid_date: paidAmount > 0 ? formatDate(today) : '',
      updated_at: today.toISOString(),
    }
    updated.status = computeStatus(updated)
    await putItem('rentRecords', updated)
    await load()
  }

  const handleMarkPaid = async (record) => {
    const today = new Date()
    const updated = {
      ...record,
      paid_amount: Number(record.amount) || 0,
      paid_date: formatDate(today),
      status: 'PAID',
      updated_at: today.toISOString(),
    }
    await putItem('rentRecords', updated)
    await load()
  }

  const handleMarkAllPaid = async () => {
    if (filtered.length === 0) return
    const db = await getDb()
    const tx = db.transaction('rentRecords', 'readwrite')
    const today = new Date()
    const paidDate = formatDate(today)
    const nowIso = today.toISOString()
    for (const record of filtered) {
      await tx.store.put({
        ...record,
        paid_amount: Number(record.amount) || 0,
        paid_date: paidDate,
        status: 'PAID',
        updated_at: nowIso,
      })
    }
    await tx.done
    await load()
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">账单列表</h2>
        <div className="controls" style={{ marginBottom: '1rem' }}>
          <div className="field">
            <label>期间（YYYY-MM）</label>
            <input
              type="month"
              value={period}
              onChange={(event) => setPeriod(event.target.value)}
            />
          </div>
          <div className="field">
            <label>状态筛选</label>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">全部</option>
              <option value="UNPAID">未收</option>
              <option value="PARTIAL">部分</option>
              <option value="PAID">已收</option>
              <option value="OVERDUE">逾期</option>
            </select>
          </div>
          <button
            className="button"
            onClick={handleMarkAllPaid}
            disabled={filtered.length === 0}
          >
            一键标记已收
          </button>
        </div>
        {loading ? (
          <p className="notice">加载中…</p>
        ) : filtered.length === 0 ? (
          <p className="notice">暂无账单。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>房源</th>
                <th>租客</th>
                <th>到期日</th>
                <th>金额</th>
                <th>已收</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => {
                const lease = leaseMap.get(record.lease_id)
                const property = propertyMap.get(lease?.property_id)
                const tenant = tenantMap.get(lease?.tenant_id)
                return (
                  <tr key={record.record_id}>
                    <td>{property?.name || '未命名'}</td>
                    <td>{tenant?.name || '未命名'}</td>
                    <td>{record.due_date}</td>
                    <td>¥ {Number(record.amount || 0).toFixed(2)}</td>
                    <td>
                      <input
                        type="number"
                        step="0.01"
                        value={
                          paidMap[record.record_id] ??
                          Number(record.paid_amount || 0)
                        }
                        onChange={(event) =>
                          handlePaidChange(record.record_id, event.target.value)
                        }
                      />
                    </td>
                    <td>
                      <span className={statusClass(record.status)}>
                        {STATUS_LABELS[record.status] || record.status}
                      </span>
                    </td>
                    <td className="controls">
                      <button
                        className="button secondary"
                        onClick={() => handleSavePayment(record)}
                      >
                        保存
                      </button>
                      <button
                        className="button"
                        onClick={() => handleMarkPaid(record)}
                        disabled={record.status === 'PAID'}
                      >
                        标记已收
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
