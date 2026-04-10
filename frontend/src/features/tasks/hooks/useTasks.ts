import { useEffect, useState } from 'react'
import { ApiError } from '../../../api/client'
import { getTasks } from '../../../api/tasksApi'
import type { TaskItem } from '../types/taskTypes'

export function useTasks() {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTasks = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const nextTasks = await getTasks()
      setTasks(nextTasks)
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : 'Unable to load tasks right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadTasks()
  }, [])

  return {
    tasks,
    isLoading,
    error,
    reloadTasks: loadTasks,
  }
}
