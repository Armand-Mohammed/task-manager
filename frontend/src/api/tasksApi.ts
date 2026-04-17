import { apiRequest } from './client'
import type {
  TaskItem,
  TaskMutationInput,
  TaskStatus,
} from '../features/tasks/types/taskTypes'

const TASKS_ROUTE = '/api/v1/tasks'

export async function getTasks(status?: TaskStatus | 'all') {
  const query =
    status && status !== 'all'
      ? `${TASKS_ROUTE}?status=${encodeURIComponent(status)}`
      : TASKS_ROUTE

  const response = await apiRequest<TaskItem[]>(query)
  return response.data
}

export async function createTask(input: TaskMutationInput) {
  const response = await apiRequest<TaskItem>(TASKS_ROUTE, {
    method: 'POST',
    body: JSON.stringify(input),
  })

  return response.data
}

export async function updateTask(id: number, input: TaskMutationInput) {
  const response = await apiRequest<TaskItem>(`${TASKS_ROUTE}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })

  return response.data
}

export async function deleteTask(id: number) {
  await apiRequest<null>(`${TASKS_ROUTE}/${id}`, {
    method: 'DELETE',
  })
}
