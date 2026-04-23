export type TaskStatus = 'todo' | 'in_progress' | 'done'

export type TaskFilter = TaskStatus | 'all'

export type TaskSort = 'createdAt' | 'dueDate' | 'title'

export type TaskItem = {
  id: number
  title: string
  description: string | null
  status: TaskStatus
  createdAt: string
  updatedAt: string
  dueDate: string | null
}

export type TaskMutationInput = {
  title: string
  description: string | null
  status: TaskStatus
  dueDate: string | null
}

export type TaskStatusCounts = {
  all: number
  todo: number
  in_progress: number
  done: number
}

export type TaskListQuery = {
  status: TaskFilter
  search: string
  sortBy: TaskSort
  page: number
  pageSize: number
}

export type PagedTaskList = {
  items: TaskItem[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  statusCounts: TaskStatusCounts
}

export const TASK_STATUS_OPTIONS: Array<{
  label: string
  value: TaskStatus
}> = [
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
]

export const TASK_SORT_OPTIONS: Array<{
  label: string
  value: TaskSort
}> = [
  { label: 'Newest first', value: 'createdAt' },
  { label: 'Due date', value: 'dueDate' },
  { label: 'Title', value: 'title' },
]
