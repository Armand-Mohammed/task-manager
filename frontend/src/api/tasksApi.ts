import { apiRequest } from './client'
import type {
  TaskItem,
  TaskMutationInput,
  TaskStatus,
} from '../features/tasks/types/taskTypes'

export async function getTasks(status?: TaskStatus | 'all') {
  const query =
    status && status !== 'all'
      ? `/tasks?status=${encodeURIComponent(status)}`
      : '/tasks'

  const response = await apiRequest<TaskItem[]>(query)
  return response.data
}

export async function createTask(input: TaskMutationInput) {
  const response = await apiRequest<TaskItem>('/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  })

  return response.data
}

export async function updateTask(id: number, input: TaskMutationInput) {
  const response = await apiRequest<TaskItem>(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })

  return response.data
}

export async function deleteTask(id: number) {
  await apiRequest<null>(`/tasks/${id}`, {
    method: 'DELETE',
  })
}
