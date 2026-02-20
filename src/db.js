import { openDB } from 'idb'

const DB_NAME = 'landlord-pwa'
const DB_VERSION = 1

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains('properties')) {
      const store = db.createObjectStore('properties', {
        keyPath: 'property_id',
        autoIncrement: true,
      })
      store.createIndex('name', 'name')
      store.createIndex('status', 'status')
    }

    if (!db.objectStoreNames.contains('tenants')) {
      const store = db.createObjectStore('tenants', {
        keyPath: 'tenant_id',
        autoIncrement: true,
      })
      store.createIndex('name', 'name')
    }

    if (!db.objectStoreNames.contains('leases')) {
      const store = db.createObjectStore('leases', {
        keyPath: 'lease_id',
        autoIncrement: true,
      })
      store.createIndex('property_id', 'property_id')
      store.createIndex('tenant_id', 'tenant_id')
      store.createIndex('start_date', 'start_date')
      store.createIndex('end_date', 'end_date')
    }

    if (!db.objectStoreNames.contains('rentRecords')) {
      const store = db.createObjectStore('rentRecords', {
        keyPath: 'record_id',
        autoIncrement: true,
      })
      store.createIndex('lease_id', 'lease_id')
      store.createIndex('period', 'period')
      store.createIndex('status', 'status')
      store.createIndex('due_date', 'due_date')
      store.createIndex('lease_period', ['lease_id', 'period'])
    }
  },
})

export const getDb = () => dbPromise

export async function getAll(store) {
  return (await dbPromise).getAll(store)
}

export async function getById(store, id) {
  return (await dbPromise).get(store, id)
}

export async function addItem(store, item) {
  return (await dbPromise).add(store, item)
}

export async function putItem(store, item) {
  return (await dbPromise).put(store, item)
}

export async function deleteItem(store, id) {
  return (await dbPromise).delete(store, id)
}

export async function bulkPut(store, items) {
  const db = await dbPromise
  const tx = db.transaction(store, 'readwrite')
  for (const item of items) {
    await tx.store.put(item)
  }
  await tx.done
}

export async function clearStore(store) {
  return (await dbPromise).clear(store)
}

export async function getByIndex(store, indexName, query) {
  return (await dbPromise).getFromIndex(store, indexName, query)
}

export async function getAllByIndex(store, indexName, query) {
  return (await dbPromise).getAllFromIndex(store, indexName, query)
}
