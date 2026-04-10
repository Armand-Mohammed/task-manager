import {
  formatDueDate,
  getStatusLabel,
  isOverdue,
} from '../mappers/taskMappers'
import type { TaskItem, TaskStatus } from '../types/taskTypes'

type TaskListItemProps = {
  task: TaskItem
  isUpdating: boolean
  isDeleting: boolean
  onEditClick: () => void
  onStatusChange: (status: TaskStatus) => Promise<boolean>
  onDeleteClick: () => void
}

export function TaskListItem({
  task,
  isUpdating,
  isDeleting,
  onEditClick,
  onStatusChange,
  onDeleteClick,
}: TaskListItemProps) {
  const overdue = isOverdue(task)

  return (
    <article
      className={overdue ? 'task-card task-card-overdue' : 'task-card'}
      data-testid="task-card"
    >
      <div className="task-card-header">
        <div>
          <div className="task-meta-row">
            <span className={`status-badge status-${task.status}`}>
              {getStatusLabel(task.status)}
            </span>
            <span className="task-timestamp">
              Updated {new Date(task.updatedAt).toLocaleString()}
            </span>
          </div>
          <h3>{task.title}</h3>
        </div>
        <div className="task-card-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={onEditClick}
            disabled={isUpdating || isDeleting}
          >
            Edit
          </button>
          <button
            type="button"
            className="button button-ghost"
            onClick={onDeleteClick}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>

      <p className="task-description">
        {task.description || 'No description provided.'}
      </p>

      <div className="task-card-footer">
        <label className="field-inline">
          <span>Status</span>
          <select
            value={task.status}
            onChange={(event) =>
              void onStatusChange(event.target.value as TaskStatus)
            }
            disabled={isUpdating}
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </label>

        <div className="task-card-due">
          <span>{overdue ? 'Overdue' : 'Due date'}</span>
          <strong>{formatDueDate(task.dueDate)}</strong>
        </div>
      </div>
    </article>
  )
}
