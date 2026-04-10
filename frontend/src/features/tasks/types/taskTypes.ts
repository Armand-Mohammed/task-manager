export type TaskStatus = 'todo' | 'in_progress' | 'done'

export type TaskFilter = TaskStatus | 'all'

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

export const TASK_STATUS_OPTIONS: Array<{
  label: string
  value: TaskStatus
}> = [
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
]
