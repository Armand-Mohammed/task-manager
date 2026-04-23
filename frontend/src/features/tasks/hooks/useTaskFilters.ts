import { useState } from 'react'
import type { TaskFilter, TaskSort } from '../types/taskTypes'

export function useTaskFilters() {
  const [selectedStatus, setSelectedStatus] = useState<TaskFilter>('all')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<TaskSort>('createdAt')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)

  return {
    selectedStatus,
    setSelectedStatus: (status: TaskFilter) => {
      setSelectedStatus(status)
      setPage(1)
    },
    search,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },
    sortBy,
    setSortBy: (value: TaskSort) => {
      setSortBy(value)
      setPage(1)
    },
    page,
    setPage,
    pageSize,
    setPageSize: (value: number) => {
      setPageSize(value)
      setPage(1)
    },
  }
}
