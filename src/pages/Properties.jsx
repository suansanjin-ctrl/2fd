import { useEffect, useState } from 'react'
import { addItem, deleteItem, getAll, putItem } from '../db.js'

const initialForm = {
  name: '',
  address: '',
  status: 'ACTIVE',
  notes: '',
}

export default function Properties() {
  const [properties, setProperties] = useState([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState(null)

  const load = async () => {
    const data = await getAll('properties')
    setProperties(data)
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
      address: form.address.trim(),
      notes: form.notes.trim(),
    }
    if (!payload.name) return
    if (editingId) {
      await putItem('properties', { ...payload, property_id: editingId })
    } else {
      await addItem('properties', payload)
    }
    setForm(initialForm)
    setEditingId(null)
    await load()
  }

  const handleEdit = (property) => {
    setForm({
      name: property.name || '',
      address: property.address || '',
      status: property.status || 'ACTIVE',
      notes: property.notes || '',
    })
    setEditingId(property.property_id)
  }

  const handleDelete = async (propertyId) => {
    await deleteItem('properties', propertyId)
    await load()
  }

  return (
    <div className="grid" style={{ gap: '1.5rem' }}>
      <section className="card">
        <h2 className="section-title">
          {editingId ? '编辑房源' : '新增房源'}
        </h2>
        <form className="grid grid-2" onSubmit={handleSubmit}>
          <div className="field">
            <label>名称</label>
            <input
              value={form.name}
              onChange={(event) => handleChange('name', event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>状态</label>
            <select
              value={form.status}
              onChange={(event) => handleChange('status', event.target.value)}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>地址</label>
            <input
              value={form.address}
              onChange={(event) => handleChange('address', event.target.value)}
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
        <h2 className="section-title">房源列表</h2>
        {properties.length === 0 ? (
          <p className="notice">暂无房源。</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>名称</th>
                <th>地址</th>
                <th>状态</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((property) => (
                <tr key={property.property_id}>
                  <td>{property.name}</td>
                  <td>{property.address}</td>
                  <td>{property.status}</td>
                  <td className="controls">
                    <button
                      className="button secondary"
                      onClick={() => handleEdit(property)}
                    >
                      编辑
                    </button>
                    <button
                      className="button danger"
                      onClick={() => handleDelete(property.property_id)}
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
