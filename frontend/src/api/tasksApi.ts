import { apiRequest } from './client'
import type {
  PagedTaskList,
  TaskItem,
  TaskListQuery,
  TaskMutationInput,
} from '../features/tasks/types/taskTypes'

const TASKS_ROUTE = '/api/v1/tasks'

export async function getTasks(query: TaskListQuery) {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
  })

  if (query.status !== 'all') {
    searchParams.set('status', query.status)
  }

  if (query.search.trim()) {
    searchParams.set('search', query.search.trim())
  }

  const response = await apiRequest<PagedTaskList>(
    `${TASKS_ROUTE}?${searchParams.toString()}`,
  )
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
