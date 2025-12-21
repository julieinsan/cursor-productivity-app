// Storage utility using IndexedDB with localStorage fallback
// Provides better storage capacity and performance for PWA

const DB_NAME = 'ProductivityAppDB'
const DB_VERSION = 1
const STORE_TODOS = 'todos'
const STORE_CALENDAR_ITEMS = 'calendarItems'

let db: IDBDatabase | null = null

async function initDB(): Promise<IDBDatabase> {
  if (db) return db

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result
      
      if (!database.objectStoreNames.contains(STORE_TODOS)) {
        database.createObjectStore(STORE_TODOS, { keyPath: 'id' })
      }
      
      if (!database.objectStoreNames.contains(STORE_CALENDAR_ITEMS)) {
        database.createObjectStore(STORE_CALENDAR_ITEMS, { keyPath: 'id' })
      }
    }
  })
}

export async function saveTodos(todos: any[]): Promise<void> {
  try {
    const database = await initDB()
    const transaction = database.transaction([STORE_TODOS], 'readwrite')
    const store = transaction.objectStore(STORE_TODOS)
    
    // Clear existing todos and wait for it to complete
    await new Promise<void>((resolve, reject) => {
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    })
    
    // Add all todos
    await Promise.all(todos.map(todo => 
      new Promise<void>((resolve, reject) => {
        const addRequest = store.add(todo)
        addRequest.onsuccess = () => resolve()
        addRequest.onerror = () => {
          // If item already exists, try to update it instead
          if (addRequest.error?.name === 'ConstraintError') {
            const putRequest = store.put(todo)
            putRequest.onsuccess = () => resolve()
            putRequest.onerror = () => reject(putRequest.error)
          } else {
            reject(addRequest.error)
          }
        }
      })
    ))
    
    // Also save to localStorage as backup
    localStorage.setItem('todos', JSON.stringify(todos))
  } catch (error) {
    console.warn('IndexedDB save failed, using localStorage:', error)
    // Fallback to localStorage
    localStorage.setItem('todos', JSON.stringify(todos))
  }
}

export async function loadTodos(): Promise<any[]> {
  try {
    const database = await initDB()
    const transaction = database.transaction([STORE_TODOS], 'readonly')
    const store = transaction.objectStore(STORE_TODOS)
    const request = store.getAll()
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const todos = request.result
        // Always return IndexedDB result, even if empty
        // But also check localStorage for migration
        if (todos.length > 0) {
          resolve(todos)
        } else {
          // Try localStorage fallback for migration
          const fallback = localStorage.getItem('todos')
          if (fallback) {
            const parsed = JSON.parse(fallback)
            // If we have localStorage data but no IndexedDB data, migrate it
            if (parsed.length > 0) {
              saveTodos(parsed).catch(console.error)
              resolve(parsed)
            } else {
              resolve([])
            }
          } else {
            resolve([])
          }
        }
      }
      request.onerror = () => {
        // Fallback to localStorage
        const fallback = localStorage.getItem('todos')
        resolve(fallback ? JSON.parse(fallback) : [])
      }
    })
  } catch (error) {
    console.warn('IndexedDB load failed, using localStorage:', error)
    // Fallback to localStorage
    const fallback = localStorage.getItem('todos')
    return fallback ? JSON.parse(fallback) : []
  }
}

export async function saveCalendarItems(calendarItems: any[]): Promise<void> {
  try {
    const database = await initDB()
    const transaction = database.transaction([STORE_CALENDAR_ITEMS], 'readwrite')
    const store = transaction.objectStore(STORE_CALENDAR_ITEMS)
    
    // Clear existing items and wait for it to complete
    await new Promise<void>((resolve, reject) => {
      const clearRequest = store.clear()
      clearRequest.onsuccess = () => resolve()
      clearRequest.onerror = () => reject(clearRequest.error)
    })
    
    // Add all items
    await Promise.all(calendarItems.map(item => 
      new Promise<void>((resolve, reject) => {
        const addRequest = store.add(item)
        addRequest.onsuccess = () => resolve()
        addRequest.onerror = () => {
          // If item already exists, try to update it instead
          if (addRequest.error?.name === 'ConstraintError') {
            const putRequest = store.put(item)
            putRequest.onsuccess = () => resolve()
            putRequest.onerror = () => reject(putRequest.error)
          } else {
            reject(addRequest.error)
          }
        }
      })
    ))
    
    // Also save to localStorage as backup
    localStorage.setItem('calendarItems', JSON.stringify(calendarItems))
  } catch (error) {
    console.warn('IndexedDB save failed, using localStorage:', error)
    // Fallback to localStorage
    localStorage.setItem('calendarItems', JSON.stringify(calendarItems))
  }
}

export async function loadCalendarItems(): Promise<any[]> {
  try {
    const database = await initDB()
    const transaction = database.transaction([STORE_CALENDAR_ITEMS], 'readonly')
    const store = transaction.objectStore(STORE_CALENDAR_ITEMS)
    const request = store.getAll()
    
    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const items = request.result
        // Always return IndexedDB result, even if empty
        // But also check localStorage for migration
        if (items.length > 0) {
          // Migrate old items without completed field
          const migrated = items.map((item: any) => ({
            ...item,
            completed: item.completed !== undefined ? item.completed : false,
          }))
          resolve(migrated)
        } else {
          // Try localStorage fallback for migration
          const fallback = localStorage.getItem('calendarItems')
          if (fallback) {
            const parsed = JSON.parse(fallback)
            // Migrate old items without completed field
            const migrated = parsed.map((item: any) => ({
              ...item,
              completed: item.completed !== undefined ? item.completed : false,
            }))
            // If we have localStorage data but no IndexedDB data, migrate it
            if (migrated.length > 0) {
              saveCalendarItems(migrated).catch(console.error)
              resolve(migrated)
            } else {
              resolve([])
            }
          } else {
            resolve([])
          }
        }
      }
      request.onerror = () => {
        // Fallback to localStorage
        const fallback = localStorage.getItem('calendarItems')
        const parsed = fallback ? JSON.parse(fallback) : []
        // Migrate old items without completed field
        const migrated = parsed.map((item: any) => ({
          ...item,
          completed: item.completed !== undefined ? item.completed : false,
        }))
        resolve(migrated)
      }
    })
  } catch (error) {
    console.warn('IndexedDB load failed, using localStorage:', error)
    // Fallback to localStorage
    const fallback = localStorage.getItem('calendarItems')
    const parsed = fallback ? JSON.parse(fallback) : []
    // Migrate old items without completed field
    const migrated = parsed.map((item: any) => ({
      ...item,
      completed: item.completed !== undefined ? item.completed : false,
    }))
    return migrated
  }
}

