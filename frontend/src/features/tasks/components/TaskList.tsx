import type { TaskItem } from '../types/taskTypes'
import { TaskListItem } from './TaskListItem'

type TaskListProps = {
  tasks: TaskItem[]
  updatingTaskId: number | null
  deletingTaskId: number | null
  onEditClick: (task: TaskItem) => void
  onStatusChange: (task: TaskItem, status: TaskItem['status']) => Promise<boolean>
  onDeleteClick: (task: TaskItem) => void
}

export function TaskList({
  tasks,
  updatingTaskId,
  deletingTaskId,
  onEditClick,
  onStatusChange,
  onDeleteClick,
}: TaskListProps) {
  return (
    <div className="task-list" data-testid="task-list">
      {tasks.map((task) => (
        <TaskListItem
          key={task.id}
          task={task}
          isUpdating={updatingTaskId === task.id}
          isDeleting={deletingTaskId === task.id}
          onEditClick={() => onEditClick(task)}
          onStatusChange={(status) => onStatusChange(task, status)}
          onDeleteClick={() => onDeleteClick(task)}
        />
      ))}
    </div>
  )
}
