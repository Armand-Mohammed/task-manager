import type { TaskItem, TaskStatus } from '../types/taskTypes'

export function toDateInputValue(value: string | null) {
  if (!value) {
    return ''
  }

  return value.slice(0, 10)
}

export function toApiDateValue(value: string) {
  if (!value) {
    return null
  }

  return `${value}T00:00:00Z`
}

export function getStatusLabel(status: TaskStatus) {
  switch (status) {
    case 'todo':
      return 'To do'
    case 'in_progress':
      return 'In progress'
    case 'done':
      return 'Done'
  }
}

export function isOverdue(task: TaskItem) {
  if (!task.dueDate || task.status === 'done') {
    return false
  }

  const dueDate = new Date(task.dueDate)
  const now = new Date()
  return dueDate.getTime() < now.getTime()
}

export function formatDueDate(value: string | null) {
  if (!value) {
    return 'No due date'
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value))
}
