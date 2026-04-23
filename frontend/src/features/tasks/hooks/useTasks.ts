import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../api/client'
import { getTasks } from '../../../api/tasksApi'
import type {
  PagedTaskList,
  TaskListQuery,
  TaskStatusCounts,
} from '../types/taskTypes'

const emptyTaskCounts: TaskStatusCounts = {
  all: 0,
  todo: 0,
  in_progress: 0,
  done: 0,
}

const emptyTaskList: PagedTaskList = {
  items: [],
  page: 1,
  pageSize: 6,
  totalItems: 0,
  totalPages: 0,
  statusCounts: emptyTaskCounts,
}

export function useTasks(query: TaskListQuery, onPageAdjust?: (page: number) => void) {
  const [taskList, setTaskList] = useState<PagedTaskList>(emptyTaskList)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const nextTaskList = await getTasks(query)

      if (
        nextTaskList.totalPages > 0 &&
        nextTaskList.page > nextTaskList.totalPages &&
        onPageAdjust
      ) {
        onPageAdjust(nextTaskList.totalPages)
        return
      }

      setTaskList(nextTaskList)
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : 'Unable to load tasks right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [onPageAdjust, query])

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  return {
    taskList,
    isLoading,
    error,
    reloadTasks: loadTasks,
  }
}
