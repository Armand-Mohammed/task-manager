import type { TaskItem } from '../types/taskTypes'
import { TaskListItem } from './TaskListItem'

type TaskListProps = {
  tasks: TaskItem[]
  updatingTaskId: number | null
  deletingTaskId: number | null
  onStatusChange: (task: TaskItem, status: TaskItem['status']) => Promise<boolean>
  onDeleteClick: (task: TaskItem) => void
}

export function TaskList({
  tasks,
  updatingTaskId,
  deletingTaskId,
  onStatusChange,
  onDeleteClick,
}: TaskListProps) {
  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskListItem
          key={task.id}
          task={task}
          isUpdating={updatingTaskId === task.id}
          isDeleting={deletingTaskId === task.id}
          onStatusChange={(status) => onStatusChange(task, status)}
          onDeleteClick={() => onDeleteClick(task)}
        />
      ))}
    </div>
  )
}
