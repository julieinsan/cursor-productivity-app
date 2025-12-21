'use client'

import { useState, useEffect } from 'react'
import Calendar from '@/components/Calendar'
import TodoList from '@/components/TodoList'
import { saveTodos, loadTodos, saveCalendarItems, loadCalendarItems } from '@/lib/storage'

export interface TodoItem {
  id: string
  text: string
  completed: boolean
}

export interface CalendarItem {
  id: string
  todoId: string
  text: string
  date: string
  completed: boolean
}

export default function Home() {
  const [todos, setTodos] = useState<TodoItem[]>([])
  const [calendarItems, setCalendarItems] = useState<CalendarItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null)

  // Load from IndexedDB (with localStorage fallback) on mount
  useEffect(() => {
    const loadData = async () => {
      const savedTodos = await loadTodos()
      const savedCalendarItems = await loadCalendarItems()
      
      // Always set the state, even if arrays are empty
      setTodos(savedTodos)
      setCalendarItems(savedCalendarItems)
      setIsLoaded(true)
    }
    loadData()
  }, [])

  // Save to IndexedDB (with localStorage fallback) whenever todos or calendarItems change
  // Only save after initial load is complete
  useEffect(() => {
    if (isLoaded) {
      saveTodos(todos)
    }
  }, [todos, isLoaded])

  useEffect(() => {
    if (isLoaded) {
      saveCalendarItems(calendarItems)
    }
  }, [calendarItems, isLoaded])

  const addTodo = (text: string) => {
    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text,
      completed: false,
    }
    setTodos([...todos, newTodo])
  }

  const deleteTodo = (id: string) => {
    setTodos(todos.filter(todo => todo.id !== id))
    // Also remove from calendar if it exists there
    setCalendarItems(calendarItems.filter(item => item.todoId !== id))
  }

  const toggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  const addToCalendar = (todoId: string, date: string) => {
    const todo = todos.find(t => t.id === todoId)
    if (!todo) return

    // Check if already exists for this date
    const exists = calendarItems.some(
      item => item.todoId === todoId && item.date === date
    )
    if (exists) {
      setSelectedTodoId(null)
      return
    }

    const newCalendarItem: CalendarItem = {
      id: Date.now().toString(),
      todoId,
      text: todo.text,
      date,
      completed: false,
    }
    setCalendarItems([...calendarItems, newCalendarItem])
    // Remove the task from the to-do list after adding to calendar
    setTodos(todos.filter(t => t.id !== todoId))
    setSelectedTodoId(null)
  }

  const removeFromCalendar = (id: string) => {
    setCalendarItems(calendarItems.filter(item => item.id !== id))
  }

  const toggleCalendarItem = (id: string) => {
    setCalendarItems(calendarItems.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    ))
  }

  return (
    <main className="min-h-screen p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4 sm:mb-8">Productivity App</h1>
        
        {selectedTodoId && (
          <div className="mb-4 p-3 bg-emerald-100 border border-emerald-400 rounded-lg flex items-center justify-between">
            <span className="text-emerald-800 font-medium">
              Task selected: {todos.find(t => t.id === selectedTodoId)?.text || 'Unknown'}
            </span>
            <button
              onClick={() => setSelectedTodoId(null)}
              className="text-emerald-600 hover:text-emerald-800 px-2"
              aria-label="Cancel"
            >
              ✕
            </button>
          </div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <TodoList
            todos={todos}
            onAdd={addTodo}
            onDelete={deleteTodo}
            onToggle={toggleTodo}
            onDragStart={(todoId) => todoId}
            selectedTodoId={selectedTodoId}
            onSelectTodo={setSelectedTodoId}
          />
          <Calendar
            calendarItems={calendarItems}
            onDrop={addToCalendar}
            onRemove={removeFromCalendar}
            onToggle={toggleCalendarItem}
            draggedTodoId={selectedTodoId}
            onDragStart={setSelectedTodoId}
          />
        </div>
      </div>
    </main>
  )
}

