import type { TaskFilter } from '../types/taskTypes'

type TaskFilterBarProps = {
  selectedStatus: TaskFilter
  taskCounts: Record<TaskFilter, number>
  onSelect: (status: TaskFilter) => void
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
  onSelect,
}: TaskFilterBarProps) {
  return (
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
  )
}
