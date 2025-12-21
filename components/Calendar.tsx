'use client'

import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, getDay } from 'date-fns'
import { CalendarItem } from '@/app/page'

interface CalendarProps {
  calendarItems: CalendarItem[]
  onDrop: (todoId: string, date: string) => void
  onRemove: (id: string) => void
  onToggle: (id: string) => void
  draggedTodoId?: string | null
  onDragStart?: (todoId: string | null) => void
}

export default function Calendar({ calendarItems, onDrop, onRemove, onToggle, draggedTodoId: propDraggedTodoId, onDragStart: propOnDragStart }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [internalDraggedTodoId, setInternalDraggedTodoId] = useState<string | null>(null)
  
  // Use prop if provided, otherwise use internal state
  const draggedTodoId = propDraggedTodoId !== undefined ? propDraggedTodoId : internalDraggedTodoId
  const setDraggedTodoId = propOnDragStart || setInternalDraggedTodoId

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  // Get first day of week (0 = Sunday, 6 = Saturday)
  const firstDayOfWeek = getDay(monthStart)
  
  // Create array with empty cells for days before month starts
  const emptyDays = Array(firstDayOfWeek).fill(null)
  const allDays = [...emptyDays, ...daysInMonth]

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, date: Date) => {
    e.preventDefault()
    const todoId = e.dataTransfer.getData('todoId')
    if (todoId) {
      const dateString = format(date, 'yyyy-MM-dd')
      onDrop(todoId, dateString)
    }
  }


  const getItemsForDate = (date: Date) => {
    const dateString = format(date, 'yyyy-MM-dd')
    return calendarItems.filter(item => item.date === dateString)
  }

  const formatDateKey = (date: Date) => format(date, 'yyyy-MM-dd')

  const handleDateClick = (date: Date) => {
    // If a todo is selected (mobile mode), assign it to this date
    if (draggedTodoId) {
      const dateString = format(date, 'yyyy-MM-dd')
      onDrop(draggedTodoId, dateString)
      if (setDraggedTodoId) {
        setDraggedTodoId(null)
      }
    } else {
      // Otherwise, open the date detail modal
      setSelectedDate(date)
    }
  }

  const handleCloseModal = () => {
    setSelectedDate(null)
  }

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1))
  }

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const selectedDateItems = selectedDate 
    ? calendarItems.filter(item => item.date === format(selectedDate, 'yyyy-MM-dd'))
    : []

  // Close modal on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedDate) {
        setSelectedDate(null)
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [selectedDate])

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goToPreviousMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-2xl font-semibold text-gray-800">
          {format(currentDate, 'MMMM yyyy')}
        </h2>
        <button
          onClick={goToNextMonth}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Next month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-600 py-2"
          >
            {day}
          </div>
        ))}

        {allDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="aspect-square" />
          }

          const items = getItemsForDate(day)
          const isCurrentMonth = isSameMonth(day, currentDate)
          const isToday = isSameDay(day, new Date())

          return (
            <div
              key={formatDateKey(day)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, day)}
              onClick={() => handleDateClick(day)}
              className={`
                aspect-square border border-gray-200 rounded-lg p-1 sm:p-2
                ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}
                ${isToday ? 'ring-2 ring-emerald-500' : ''}
                ${draggedTodoId ? 'bg-emerald-100 ring-2 ring-emerald-400' : ''}
                hover:bg-gray-50 active:bg-emerald-50 transition-colors cursor-pointer touch-manipulation
                min-h-[50px] sm:min-h-[100px] flex flex-col
              `}
            >
              <div className={`
                text-xs sm:text-sm font-medium mb-0.5 sm:mb-1
                ${isToday ? 'text-emerald-600' : isCurrentMonth ? 'text-gray-800' : 'text-gray-400'}
              `}>
                {format(day, 'd')}
              </div>
              <div className="flex-1 overflow-y-auto space-y-0.5 sm:space-y-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    onClick={(e) => e.stopPropagation()}
                    className={`text-[10px] sm:text-xs px-1 sm:px-2 py-0.5 sm:py-1 rounded truncate flex items-center justify-between group ${
                      item.completed
                        ? 'bg-gray-200 text-gray-500'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    <span className={`truncate flex-1 ${item.completed ? 'line-through' : ''}`}>
                      {item.text}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemove(item.id)
                      }}
                      className="opacity-70 sm:opacity-0 group-hover:opacity-100 text-emerald-600 hover:text-emerald-800 ml-1 text-xs sm:text-base"
                      aria-label="Remove"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              {draggedTodoId && (
                <div className="text-[8px] sm:text-xs text-emerald-600 font-medium mt-auto pt-0.5">
                  Tap to assign
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Date Detail Modal */}
      {selectedDate && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
          onClick={handleCloseModal}
        >
          <div 
            className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-2xl font-semibold text-gray-800">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600 hover:text-gray-800"
                aria-label="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="p-6">
              {selectedDateItems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No tasks for this date.</p>
              ) : (
                <div className="space-y-3">
                  {selectedDateItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 p-4 rounded-lg border transition-colors ${
                        item.completed 
                          ? 'bg-gray-50 border-gray-200 opacity-75' 
                          : 'bg-emerald-50 border-emerald-200'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => onToggle(item.id)}
                        className="w-5 h-5 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer flex-shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <span 
                        className={`flex-1 text-gray-800 ${
                          item.completed ? 'line-through text-gray-500' : ''
                        }`}
                      >
                        {item.text}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onRemove(item.id)
                        }}
                        className="text-red-500 hover:text-red-700 px-2 py-1 hover:bg-red-50 rounded transition-colors"
                        aria-label="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

