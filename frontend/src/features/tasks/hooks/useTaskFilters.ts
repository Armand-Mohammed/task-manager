import { useState } from 'react'
import type { TaskFilter } from '../types/taskTypes'

export function useTaskFilters() {
  const [selectedStatus, setSelectedStatus] = useState<TaskFilter>('all')

  return {
    selectedStatus,
    setSelectedStatus,
  }
}
