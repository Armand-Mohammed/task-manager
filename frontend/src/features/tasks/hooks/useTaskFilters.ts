import { useMemo, useState } from 'react'
import type { TaskFilter, TaskItem } from '../types/taskTypes'

export function useTaskFilters(tasks: TaskItem[]) {
  const [selectedStatus, setSelectedStatus] = useState<TaskFilter>('all')

  const filteredTasks = useMemo(
    () =>
      selectedStatus === 'all'
        ? tasks
        : tasks.filter((task) => task.status === selectedStatus),
    [selectedStatus, tasks],
  )

  const taskCounts = useMemo(
    () => ({
      all: tasks.length,
      todo: tasks.filter((task) => task.status === 'todo').length,
      in_progress: tasks.filter((task) => task.status === 'in_progress').length,
      done: tasks.filter((task) => task.status === 'done').length,
    }),
    [tasks],
  )

  return {
    selectedStatus,
    setSelectedStatus,
    filteredTasks,
    taskCounts,
  }
}
