import { useEffect, useMemo, useState } from 'react'
import { addItem, deleteItem, getAll, putItem } from '../db.js'

const initialForm = {
  property_id: '',
  tenant_id: '',
  start_date: '',
  end_date: '',
  rent_amount: '',
  deposit_amount: '',
  rent_due_day: 1,
  grace_days: 0,
  pay_cycle_months: 1,
  payment_method: '',
  contract_ref: '',
  notes: '',
}

export default function Leases() {
  const [leases, setLeases] = useState([])
  const [properties, setProperties] = useState([])
  const [tenants, setTenants] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)

  const load = async () => {
    const [leasesRaw, propertiesRaw, tenantsRaw] = await Promise.all([
      getAll('leases'),
      getAll('properties'),
      getAll('tenants'),
    ])
    setLeases(leasesRaw)
    setProperties(propertiesRaw)
    setTenants(tenantsRaw)
  }

  useEffect(() => {
    load()
  }, [])

  const propertyMap = useMemo(() => {
    return new Map(properties.map((p) => [String(p.property_id), p]))
  }, [properties])

  const tenantMap = useMemo(() => {
    return new Map(tenants.map((t) => [String(t.tenant_id), t]))
  }, [tenants])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      property_id: Number(form.property_id),
      tenant_id: Number(form.tenant_id),
      rent_amount: Number(form.rent_amount) || 0,
      deposit_amount: Number(form.deposit_amount) || 0,
      rent_due_day: Number(form.rent_due_day) || 1,
      grace_days: Number(form.grace_days) || 0,
      pay_cycle_months: Number(form.pay_cycle_months) || 1,
      payment_method: form.payment_method.trim(),
      contract_ref: form.contract_ref.trim(),
      notes: form.notes.trim(),
    }
    if (!payload.property_id || !payload.tenant_id || !payload.start_date) return
    if (editingId) {
      await putItem('leases', { ...payload, lease_id: editingId })
    } else {
      await addItem('leases', payload)
    }
    setForm(initialForm)
    setEditingId(null)
    await load()
  }

  const handleEdit = (lease) => {
    setForm({
      property_id: lease.property_id || '',
      tenant_id: lease.tenant_id || '',
      start_date: lease.start_date || '',
      end_date: lease.end_date || '',
      rent_amount: lease.rent_amount ?? '',
      deposit_amount: lease.deposit_amount ?? '',
      rent_due_day: lease.rent_due_day ?? 1,
      grace_days: lease.grace_days ?? 0,
      pay_cycle_months: lease.pay_cycle_months ?? 1,
      payment_method: lease.payment_method || '',
      contract_ref: lease.contract_ref || '',
      notes: lease.notes || '',
    })
    setEditingId(lease.lease_id)
  }

  const handleDelete = async (leaseId) => {
    await deleteItem('leases', leaseId)
    await load()
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">
          {editingId ? '编辑合同' : '新增合同'}
        </h2>
        <form className="grid grid-3" onSubmit={handleSubmit}>
          <div className="field">
            <label>房源</label>
            <select
              value={form.property_id}
              onChange={(event) => handleChange('property_id', event.target.value)}
              required
            >
              <option value="">请选择</option>
              {properties.map((property) => (
                <option key={property.property_id} value={property.property_id}>
                  {property.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>租客</label>
            <select
              value={form.tenant_id}
              onChange={(event) => handleChange('tenant_id', event.target.value)}
              required
            >
              <option value="">请选择</option>
              {tenants.map((tenant) => (
                <option key={tenant.tenant_id} value={tenant.tenant_id}>
                  {tenant.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>租金</label>
            <input
              type="number"
              step="0.01"
              value={form.rent_amount}
              onChange={(event) => handleChange('rent_amount', event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>押金</label>
            <input
              type="number"
              step="0.01"
              value={form.deposit_amount}
              onChange={(event) => handleChange('deposit_amount', event.target.value)}
            />
          </div>
          <div className="field">
            <label>起租日</label>
            <input
              type="date"
              value={form.start_date}
              onChange={(event) => handleChange('start_date', event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>到期日</label>
            <input
              type="date"
              value={form.end_date}
              onChange={(event) => handleChange('end_date', event.target.value)}
            />
          </div>
          <div className="field">
            <label>每月收租日</label>
            <input
              type="number"
              min="1"
              max="31"
              value={form.rent_due_day}
              onChange={(event) => handleChange('rent_due_day', event.target.value)}
            />
          </div>
          <div className="field">
            <label>宽限天数</label>
            <input
              type="number"
              min="0"
              value={form.grace_days}
              onChange={(event) => handleChange('grace_days', event.target.value)}
            />
          </div>
          <div className="field">
            <label>收款周期（月）</label>
            <input
              type="number"
              min="1"
              value={form.pay_cycle_months}
              onChange={(event) =>
                handleChange('pay_cycle_months', event.target.value)
              }
            />
          </div>
          <div className="field">
            <label>付款方式</label>
            <input
              value={form.payment_method}
              onChange={(event) =>
                handleChange('payment_method', event.target.value)
              }
            />
          </div>
          <div className="field">
            <label>合同编号</label>
            <input
              value={form.contract_ref}
              onChange={(event) => handleChange('contract_ref', event.target.value)}
            />
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>备注</label>
            <textarea
              value={form.notes}
              onChange={(event) => handleChange('notes', event.target.value)}
            />
          </div>
          <div className="controls" style={{ gridColumn: '1 / -1' }}>
            <button className="button" type="submit">
              {editingId ? '保存' : '新增'}
            </button>
            {editingId && (
              <button
                className="button secondary"
                type="button"
                onClick={() => {
                  setForm(initialForm)
                  setEditingId(null)
                }}
              >
                取消
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card">
        <h2 className="section-title">合同列表</h2>
        {leases.length === 0 ? (
          <p className="notice">暂无合同。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>房源</th>
                <th>租客</th>
                <th>起止</th>
                <th>租金</th>
                <th>收租日</th>
                <th>周期</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {leases.map((lease) => {
                const property = propertyMap.get(String(lease.property_id))
                const tenant = tenantMap.get(String(lease.tenant_id))
                return (
                  <tr key={lease.lease_id}>
                    <td>{property?.name || '未命名'}</td>
                    <td>{tenant?.name || '未命名'}</td>
                    <td>
                      {lease.start_date} ~ {lease.end_date || '长期'}
                    </td>
                    <td>¥ {Number(lease.rent_amount || 0).toFixed(2)}</td>
                    <td>{lease.rent_due_day} 号</td>
                    <td>{lease.pay_cycle_months || 1} 月</td>
                    <td className="controls">
                      <button
                        className="button secondary"
                        onClick={() => handleEdit(lease)}
                      >
                        编辑
                      </button>
                      <button
                        className="button danger"
                        onClick={() => handleDelete(lease.lease_id)}
                      >
                        删除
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
