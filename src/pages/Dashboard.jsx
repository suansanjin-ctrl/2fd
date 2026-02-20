import { useEffect, useMemo, useState } from 'react'
import { getAll } from '../db.js'
import { formatPeriod, getToday, parseDate } from '../utils/date.js'
import {
  ensureCurrentMonthRecords,
  refreshRecordStatus,
} from '../utils/records.js'

const STATUS_LABELS = {
  UNPAID: '未收',
  PARTIAL: '部分',
  PAID: '已收',
  OVERDUE: '逾期',
}

function statusClass(status) {
  return `badge ${status?.toLowerCase()}`
}


export default function Dashboard() {
  const [records, setRecords] = useState([])
  const [leases, setLeases] = useState([])
  const [properties, setProperties] = useState([])
  const [tenants, setTenants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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
    load()
  }, [])

  const today = getToday()
  const currentPeriod = formatPeriod(today)
  const sevenDaysLater = new Date(today)
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7)
  const thirtyDaysLater = new Date(today)
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30)

  const propertyMap = useMemo(() => {
    return new Map(properties.map((p) => [p.property_id, p]))
  }, [properties])

  const tenantMap = useMemo(() => {
    return new Map(tenants.map((t) => [t.tenant_id, t]))
  }, [tenants])

  const leaseMap = useMemo(() => {
    return new Map(leases.map((l) => [l.lease_id, l]))
  }, [leases])

  const currentRecords = records.filter((r) => r.period === currentPeriod)

  const stats = currentRecords.reduce(
    (acc, record) => {
      acc.totalDue += Number(record.amount) || 0
      acc.totalPaid += Number(record.paid_amount) || 0
      if (record.status === 'OVERDUE') acc.overdueCount += 1
      return acc
    },
    { totalDue: 0, totalPaid: 0, overdueCount: 0 }
  )
  const outstanding = Math.max(stats.totalDue - stats.totalPaid, 0)

  const dueSoon = currentRecords.filter((record) => {
    const due = parseDate(record.due_date)
    if (!due) return false
    return (
      due >= today &&
      due <= sevenDaysLater &&
      Number(record.paid_amount) < Number(record.amount)
    )
  })

  const expiringLeases = leases.filter((lease) => {
    if (!lease.end_date) return false
    const end = parseDate(lease.end_date)
    if (!end) return false
    return end >= today && end <= thirtyDaysLater
  })

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">本月统计（{currentPeriod}）</h2>
        {loading ? (
          <p className="notice">加载中…</p>
        ) : (
          <div className="grid grid-3">
            <div className="card">
              <h3 className="section-title">应收总额</h3>
              <p>¥ {stats.totalDue.toFixed(2)}</p>
            </div>
            <div className="card">
              <h3 className="section-title">已收总额</h3>
              <p>¥ {stats.totalPaid.toFixed(2)}</p>
            </div>
            <div className="card">
              <h3 className="section-title">未收/逾期</h3>
              <p>¥ {outstanding.toFixed(2)}</p>
              <p className="notice">逾期 {stats.overdueCount} 笔</p>
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">7天内应收</h2>
        {dueSoon.length === 0 ? (
          <p className="notice">暂无即将到期的账单。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>房源</th>
                <th>租客</th>
                <th>到期日</th>
                <th>金额</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {dueSoon.map((record) => {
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
                      <span className={statusClass(record.status)}>
                        {STATUS_LABELS[record.status] || record.status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>

      <section className="card">
        <h2 className="section-title">30天内合同到期</h2>
        {expiringLeases.length === 0 ? (
          <p className="notice">暂无即将到期的合同。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>房源</th>
                <th>租客</th>
                <th>到期日</th>
                <th>租金</th>
              </tr>
            </thead>
            <tbody>
              {expiringLeases.map((lease) => {
                const property = propertyMap.get(lease.property_id)
                const tenant = tenantMap.get(lease.tenant_id)
                return (
                  <tr key={lease.lease_id}>
                    <td>{property?.name || '未命名'}</td>
                    <td>{tenant?.name || '未命名'}</td>
                    <td>{lease.end_date}</td>
                    <td>¥ {Number(lease.rent_amount || 0).toFixed(2)}</td>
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
