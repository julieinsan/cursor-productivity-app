'use client'

import { useState, useEffect } from 'react'
import Calendar from '@/components/Calendar'
import TodoList from '@/components/TodoList'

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

  // Load from localStorage on mount
  useEffect(() => {
    const savedTodos = localStorage.getItem('todos')
    const savedCalendarItems = localStorage.getItem('calendarItems')
    
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos))
    }
    if (savedCalendarItems) {
      const parsed = JSON.parse(savedCalendarItems)
      // Migrate old calendar items that don't have completed field
      const migrated = parsed.map((item: CalendarItem) => ({
        ...item,
        completed: item.completed !== undefined ? item.completed : false,
      }))
      setCalendarItems(migrated)
    }
  }, [])

  // Save to localStorage whenever todos or calendarItems change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    localStorage.setItem('calendarItems', JSON.stringify(calendarItems))
  }, [calendarItems])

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
    if (exists) return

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
    <main className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Productivity App</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TodoList
            todos={todos}
            onAdd={addTodo}
            onDelete={deleteTodo}
            onToggle={toggleTodo}
            onDragStart={(todoId) => todoId}
          />
          <Calendar
            calendarItems={calendarItems}
            onDrop={addToCalendar}
            onRemove={removeFromCalendar}
            onToggle={toggleCalendarItem}
          />
        </div>
      </div>
    </main>
  )
}

