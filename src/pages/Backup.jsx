import { useState } from 'react'
import Papa from 'papaparse'
import { bulkPut, clearStore, getAll } from '../db.js'
import { downloadFile, readFileAsText } from '../utils/files.js'

export default function Backup() {
  const [status, setStatus] = useState('')

  const handleExportJson = async () => {
    const [properties, tenants, leases, rentRecords] = await Promise.all([
      getAll('properties'),
      getAll('tenants'),
      getAll('leases'),
      getAll('rentRecords'),
    ])
    const payload = {
      properties,
      tenants,
      leases,
      rentRecords,
    }
    const json = JSON.stringify(payload, null, 2)
    downloadFile(`landlord-backup-${Date.now()}.json`, json, 'application/json')
  }

  const handleImportJson = async (file) => {
    if (!file) return
    try {
      const text = await readFileAsText(file)
      const data = JSON.parse(text)
      await Promise.all([
        clearStore('properties'),
        clearStore('tenants'),
        clearStore('leases'),
        clearStore('rentRecords'),
      ])
      await Promise.all([
        bulkPut('properties', data.properties || []),
        bulkPut('tenants', data.tenants || []),
        bulkPut('leases', data.leases || []),
        bulkPut('rentRecords', data.rentRecords || []),
      ])
      setStatus('JSON 导入完成，已覆盖本地数据。')
    } catch (error) {
      setStatus(`JSON 导入失败：${error.message}`)
    }
  }

  const handleExportBills = async () => {
    const [records, leases, properties, tenants] = await Promise.all([
      getAll('rentRecords'),
      getAll('leases'),
      getAll('properties'),
      getAll('tenants'),
    ])
    const propertyMap = new Map(properties.map((p) => [p.property_id, p]))
    const tenantMap = new Map(tenants.map((t) => [t.tenant_id, t]))
    const leaseMap = new Map(leases.map((l) => [l.lease_id, l]))

    const rows = records.map((record) => {
      const lease = leaseMap.get(record.lease_id)
      const property = propertyMap.get(lease?.property_id)
      const tenant = tenantMap.get(lease?.tenant_id)
      return {
        record_id: record.record_id,
        lease_id: record.lease_id,
        period: record.period,
        due_date: record.due_date,
        deadline_date: record.deadline_date,
        amount: record.amount,
        status: record.status,
        paid_amount: record.paid_amount,
        paid_date: record.paid_date,
        proof_ref: record.proof_ref,
        notes: record.notes,
        created_at: record.created_at,
        updated_at: record.updated_at,
        property_name: property?.name || '',
        tenant_name: tenant?.name || '',
      }
    })

    const csv = Papa.unparse(rows)
    downloadFile(`rent-records-${Date.now()}.csv`, csv, 'text/csv')
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">备份与恢复</h2>
        <div className="controls" style={{ marginBottom: '1rem' }}>
          <button className="button" onClick={handleExportJson}>
            导出全量 JSON
          </button>
          <label className="button secondary">
            导入 JSON 覆盖
            <input
              type="file"
              accept=".json"
              style={{ display: 'none' }}
              onChange={(event) => handleImportJson(event.target.files?.[0])}
            />
          </label>
          <button className="button" onClick={handleExportBills}>
            导出账单 CSV
          </button>
        </div>
        {status && <p className="notice">{status}</p>}
      </section>
    </div>
  )
}
