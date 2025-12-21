'use client'

import { useState } from 'react'
import { TodoItem } from '@/app/page'

interface TodoListProps {
  todos: TodoItem[]
  onAdd: (text: string) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
  onDragStart: (todoId: string) => void
  selectedTodoId?: string | null
  onSelectTodo?: (todoId: string | null) => void
}

export default function TodoList({
  todos,
  onAdd,
  onDelete,
  onToggle,
  onDragStart,
  selectedTodoId,
  onSelectTodo,
}: TodoListProps) {
  const [inputValue, setInputValue] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (inputValue.trim()) {
      onAdd(inputValue.trim())
      setInputValue('')
    }
  }

  const handleDragStart = (e: React.DragEvent, todoId: string) => {
    e.dataTransfer.setData('todoId', todoId)
    e.dataTransfer.effectAllowed = 'move'
    onDragStart(todoId)
  }

  const incompleteTodos = todos.filter(todo => !todo.completed)
  const completedTodos = todos.filter(todo => todo.completed)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">To-Do List</h2>
      
      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
          >
            Add
          </button>
        </div>
      </form>

      <div className="space-y-2">
        {incompleteTodos.length === 0 && completedTodos.length === 0 && (
          <p className="text-gray-500 text-center py-8">No tasks yet. Add one above!</p>
        )}
        
        {incompleteTodos.map((todo) => {
          const isSelected = selectedTodoId === todo.id
          return (
            <div
              key={todo.id}
              draggable
              onDragStart={(e) => handleDragStart(e, todo.id)}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-colors group ${
                isSelected
                  ? 'bg-emerald-100 border-emerald-400 ring-2 ring-emerald-400'
                  : 'bg-gray-50 border-gray-200 hover:border-emerald-300'
              } ${onSelectTodo ? 'cursor-pointer touch-manipulation' : 'cursor-move'}`}
            >
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={(e) => {
                  e.stopPropagation()
                  onToggle(todo.id)
                }}
                onClick={(e) => e.stopPropagation()}
                className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
              />
              <span
                onClick={(e) => {
                  // For mobile: tap text to select/deselect task
                  if (onSelectTodo && 'ontouchstart' in window) {
                    e.stopPropagation()
                    onSelectTodo(isSelected ? null : todo.id)
                  }
                }}
                onTouchStart={(e) => {
                  // For mobile: tap text to select/deselect task
                  if (onSelectTodo) {
                    e.stopPropagation()
                    onSelectTodo(isSelected ? null : todo.id)
                  }
                }}
                className="flex-1 text-gray-800 touch-manipulation"
              >
                {todo.text}
              </span>
              {isSelected && (
                <span className="text-xs text-emerald-600 font-medium px-2 py-1 bg-emerald-200 rounded hidden sm:inline-block">
                  Tap date to assign
                </span>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(todo.id)
                }}
                className="opacity-70 sm:opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity px-2"
                aria-label="Delete"
              >
                ×
              </button>
            </div>
          )
        })}

        {completedTodos.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 mb-2">Completed</h3>
            {completedTodos.map((todo) => (
              <div
                key={todo.id}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 opacity-60"
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => onToggle(todo.id)}
                  className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                />
                <span className="flex-1 text-gray-800 line-through">{todo.text}</span>
                <button
                  onClick={() => onDelete(todo.id)}
                  className="text-red-500 hover:text-red-700 px-2"
                  aria-label="Delete"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

