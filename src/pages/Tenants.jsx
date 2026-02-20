import { useEffect, useState } from 'react'
import { addItem, deleteItem, getAll, putItem } from '../db.js'

const initialForm = {
  name: '',
  phone: '',
  notes: '',
}

export default function Tenants() {
  const [tenants, setTenants] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)

  const load = async () => {
    const data = await getAll('tenants')
    setTenants(data)
  }

  useEffect(() => {
    load()
  }, [])

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const payload = {
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
    }
    if (!payload.name) return
    if (editingId) {
      await putItem('tenants', { ...payload, tenant_id: editingId })
    } else {
      await addItem('tenants', payload)
    }
    setForm(initialForm)
    setEditingId(null)
    await load()
  }

  const handleEdit = (tenant) => {
    setForm({
      name: tenant.name || '',
      phone: tenant.phone || '',
      notes: tenant.notes || '',
    })
    setEditingId(tenant.tenant_id)
  }

  const handleDelete = async (tenantId) => {
    await deleteItem('tenants', tenantId)
    await load()
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">
          {editingId ? '编辑租客' : '新增租客'}
        </h2>
        <form className="grid grid-2" onSubmit={handleSubmit}>
          <div className="field">
            <label>姓名</label>
            <input
              value={form.name}
              onChange={(event) => handleChange('name', event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>电话</label>
            <input
              value={form.phone}
              onChange={(event) => handleChange('phone', event.target.value)}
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
        <h2 className="section-title">租客列表</h2>
        {tenants.length === 0 ? (
          <p className="notice">暂无租客。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>姓名</th>
                <th>电话</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((tenant) => (
                <tr key={tenant.tenant_id}>
                  <td>{tenant.name}</td>
                  <td>{tenant.phone}</td>
                  <td className="controls">
                    <button
                      className="button secondary"
                      onClick={() => handleEdit(tenant)}
                    >
                      编辑
                    </button>
                    <button
                      className="button danger"
                      onClick={() => handleDelete(tenant.tenant_id)}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
