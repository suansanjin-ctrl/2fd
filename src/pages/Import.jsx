import { useState } from 'react'
import Papa from 'papaparse'
import { bulkPut } from '../db.js'
import { readFileAsText } from '../utils/files.js'

function toNumber(value) {
  if (value === undefined || value === null || value === '') return undefined
  const num = Number(value)
  return Number.isNaN(num) ? undefined : num
}

const propertyFields = ['property_id', 'name', 'address', 'status', 'notes']
const tenantFields = ['tenant_id', 'name', 'phone', 'notes']
const leaseFields = [
  'lease_id',
  'property_id',
  'tenant_id',
  'start_date',
  'end_date',
  'rent_amount',
  'deposit_amount',
  'rent_due_day',
  'grace_days',
  'pay_cycle_months',
  'payment_method',
  'contract_ref',
  'notes',
]

export default function ImportPage() {
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  const parseCsv = async (file) => {
    const text = await readFileAsText(file)
    const result = Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
    })
    if (result.errors?.length) {
      throw new Error(result.errors.map((e) => e.message).join('; '))
    }
    return result.data
  }

  const handleImport = async (type, file) => {
    if (!file) return
    setLoading(true)
    try {
      const rows = await parseCsv(file)
      let normalized = []
      if (type === 'properties') {
        normalized = rows
          .filter((row) => row.name)
          .map((row) => {
            const item = {
              property_id: toNumber(row.property_id),
              name: row.name?.trim() || '',
              address: row.address?.trim() || '',
              status: row.status?.trim() || 'ACTIVE',
              notes: row.notes?.trim() || '',
            }
            if (item.property_id === undefined) delete item.property_id
            return item
          })
      } else if (type === 'tenants') {
        normalized = rows
          .filter((row) => row.name)
          .map((row) => {
            const item = {
              tenant_id: toNumber(row.tenant_id),
              name: row.name?.trim() || '',
              phone: row.phone?.trim() || '',
              notes: row.notes?.trim() || '',
            }
            if (item.tenant_id === undefined) delete item.tenant_id
            return item
          })
      } else if (type === 'leases') {
        normalized = rows
          .filter((row) => row.property_id && row.tenant_id)
          .map((row) => {
            const item = {
              lease_id: toNumber(row.lease_id),
              property_id: toNumber(row.property_id),
              tenant_id: toNumber(row.tenant_id),
              start_date: row.start_date || '',
              end_date: row.end_date || '',
              rent_amount: toNumber(row.rent_amount) || 0,
              deposit_amount: toNumber(row.deposit_amount) || 0,
              rent_due_day: toNumber(row.rent_due_day) || 1,
              grace_days: toNumber(row.grace_days) || 0,
              pay_cycle_months: toNumber(row.pay_cycle_months) || 1,
              payment_method: row.payment_method?.trim() || '',
              contract_ref: row.contract_ref?.trim() || '',
              notes: row.notes?.trim() || '',
            }
            if (item.lease_id === undefined) delete item.lease_id
            return item
          })
      }

      await bulkPut(type, normalized)
      setStatus(`导入 ${type} 成功，共 ${normalized.length} 条。`)
    } catch (error) {
      setStatus(`导入失败：${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">CSV 导入</h2>
        <p className="notice">
          CSV 表头请使用字段名：
          <br />
          properties：{propertyFields.join(', ')}
          <br />
          tenants：{tenantFields.join(', ')}
          <br />
          leases：{leaseFields.join(', ')}
        </p>
        <div className="grid" style={{ gap: '1rem' }}>
          <div className="controls">
            <input
              type="file"
              accept=".csv"
              onChange={(event) =>
                handleImport('properties', event.target.files?.[0])
              }
              disabled={loading}
            />
            <span>properties.csv</span>
          </div>
          <div className="controls">
            <input
              type="file"
              accept=".csv"
              onChange={(event) =>
                handleImport('tenants', event.target.files?.[0])
              }
              disabled={loading}
            />
            <span>tenants.csv</span>
          </div>
          <div className="controls">
            <input
              type="file"
              accept=".csv"
              onChange={(event) =>
                handleImport('leases', event.target.files?.[0])
              }
              disabled={loading}
            />
            <span>leases.csv</span>
          </div>
        </div>
        {status && <p className="notice">{status}</p>}
      </section>
    </div>
  )
}
