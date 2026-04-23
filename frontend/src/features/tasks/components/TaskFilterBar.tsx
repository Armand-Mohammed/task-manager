import { TASK_SORT_OPTIONS } from '../types/taskTypes'
import type { TaskFilter, TaskSort } from '../types/taskTypes'

type TaskFilterBarProps = {
  selectedStatus: TaskFilter
  taskCounts: Record<TaskFilter, number>
  search: string
  sortBy: TaskSort
  pageSize: number
  onSelect: (status: TaskFilter) => void
  onSearchChange: (value: string) => void
  onSortChange: (value: TaskSort) => void
  onPageSizeChange: (value: number) => void
}

const FILTERS: Array<{ label: string; value: TaskFilter }> = [
  { label: 'All tasks', value: 'all' },
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
]

export function TaskFilterBar({
  selectedStatus,
  taskCounts,
  search,
  sortBy,
  pageSize,
  onSelect,
  onSearchChange,
  onSortChange,
  onPageSizeChange,
}: TaskFilterBarProps) {
  return (
    <>
      <div className="filter-bar" aria-label="Task filters">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            className={
              filter.value === selectedStatus
                ? 'filter-pill filter-pill-active'
                : 'filter-pill'
            }
            onClick={() => onSelect(filter.value)}
          >
            <span>{filter.label}</span>
            <strong>{taskCounts[filter.value]}</strong>
          </button>
        ))}
      </div>

      <div className="toolbar-row" aria-label="Task search and sorting">
        <label className="field">
          <span>Search</span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search title or description"
          />
        </label>

        <label className="field">
          <span>Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => onSortChange(event.target.value as TaskSort)}
          >
            {TASK_SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Page size</span>
          <select
            value={pageSize}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
          >
            {[6, 12, 24].map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  )
}
