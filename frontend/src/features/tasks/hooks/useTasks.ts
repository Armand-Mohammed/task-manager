import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../api/client'
import { getTasks } from '../../../api/tasksApi'
import type { TaskFilter, TaskItem } from '../types/taskTypes'

const emptyTaskCounts = {
  all: 0,
  todo: 0,
  in_progress: 0,
  done: 0,
} satisfies Record<TaskFilter, number>

function buildTaskCounts(tasks: TaskItem[]) {
  return {
    all: tasks.length,
    todo: tasks.filter((task) => task.status === 'todo').length,
    in_progress: tasks.filter((task) => task.status === 'in_progress').length,
    done: tasks.filter((task) => task.status === 'done').length,
  } satisfies Record<TaskFilter, number>
}

export function useTasks(selectedStatus: TaskFilter) {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [taskCounts, setTaskCounts] =
    useState<Record<TaskFilter, number>>(emptyTaskCounts)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [allTasks, visibleTasks] =
        selectedStatus === 'all'
          ? await Promise.all([getTasks('all'), Promise.resolve<TaskItem[]>([])])
          : await Promise.all([getTasks('all'), getTasks(selectedStatus)])

      setTaskCounts(buildTaskCounts(allTasks))
      setTasks(selectedStatus === 'all' ? allTasks : visibleTasks)
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error.message
          : 'Unable to load tasks right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [selectedStatus])

  useEffect(() => {
    void loadTasks()
  }, [loadTasks])

  return {
    tasks,
    taskCounts,
    isLoading,
    error,
    reloadTasks: loadTasks,
  }
}
