import { useMemo, useState } from 'react'
import { DeleteTaskDialog } from './DeleteTaskDialog'
import { EditTaskDialog } from './EditTaskDialog'
import { TaskFilterBar } from './TaskFilterBar'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'
import { useTaskFilters } from '../hooks/useTaskFilters'
import { useTaskMutations } from '../hooks/useTaskMutations'
import { useTasks } from '../hooks/useTasks'
import type { TaskItem } from '../types/taskTypes'

export function TaskPage() {
  const [pendingDelete, setPendingDelete] = useState<TaskItem | null>(null)
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null)
  const { selectedStatus, setSelectedStatus } = useTaskFilters()
  const { tasks, taskCounts, isLoading, error, reloadTasks } =
    useTasks(selectedStatus)
  const {
    createNewTask,
    updateExistingTask,
    updateTaskStatus,
    removeTask,
    mutationState,
    error: mutationError,
    fieldErrors,
    clearErrors,
  } = useTaskMutations(reloadTasks)

  const openTasks = useMemo(
    () => taskCounts.todo + taskCounts.in_progress,
    [taskCounts.in_progress, taskCounts.todo],
  )

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Task manager</p>
          <h1>Stay sharp on what is next, blocked, and overdue.</h1>
          <p className="hero-copy">
            Review tasks, change status inline, and keep reviewers in the loop
            with a clear, low-friction workflow.
          </p>
        </div>
        <div className="hero-metrics">
          <div>
            <span>Total tasks</span>
            <strong>{tasks.length}</strong>
          </div>
          <div>
            <span>Open work</span>
            <strong>{openTasks}</strong>
          </div>
        </div>
      </section>

      <TaskForm
        isSubmitting={mutationState.create}
        error={mutationState.create ? null : mutationError}
        fieldErrors={fieldErrors}
        onChange={clearErrors}
        onSubmit={createNewTask}
      />

      <section className="content-panel">
        <div className="content-header">
          <div>
            <p className="eyebrow">Queue</p>
            <h2>Current tasks</h2>
          </div>
          <button
            type="button"
            className="button button-secondary"
            onClick={() => {
              clearErrors()
              void reloadTasks()
            }}
            disabled={isLoading}
          >
            Refresh
          </button>
        </div>

        <TaskFilterBar
          selectedStatus={selectedStatus}
          taskCounts={taskCounts}
          onSelect={setSelectedStatus}
        />

        {error ? <div className="notice notice-error">{error}</div> : null}
        {mutationError && !editingTask && !mutationState.create ? (
          <div className="notice notice-error">{mutationError}</div>
        ) : null}

        {isLoading ? <div className="notice">Loading tasks...</div> : null}

        {!isLoading && !error && tasks.length === 0 ? (
          <div className="empty-state">
            <h3>{taskCounts.all === 0 ? 'No tasks yet' : 'No tasks match this filter'}</h3>
            <p>
              {taskCounts.all === 0
                ? 'Add the first task above to start building out the reviewer-ready workflow.'
                : 'Try a different status filter or update a task inline.'}
            </p>
          </div>
        ) : null}

        {!isLoading && !error && tasks.length > 0 ? (
          <TaskList
            tasks={tasks}
            updatingTaskId={mutationState.update}
            deletingTaskId={mutationState.delete}
            onEditClick={(task) => {
              clearErrors()
              setEditingTask(task)
            }}
            onStatusChange={(task, status) => updateTaskStatus(task, status)}
            onDeleteClick={setPendingDelete}
          />
        ) : null}
      </section>

      {pendingDelete ? (
        <DeleteTaskDialog
          taskTitle={pendingDelete.title}
          isDeleting={mutationState.delete === pendingDelete.id}
          onCancel={() => setPendingDelete(null)}
          onConfirm={async () => {
            const deleted = await removeTask(pendingDelete.id)
            if (deleted) {
              setPendingDelete(null)
            }
          }}
        />
      ) : null}

      {editingTask ? (
        <EditTaskDialog
          task={editingTask}
          isSaving={mutationState.update === editingTask.id}
          error={mutationState.update === editingTask.id ? mutationError : null}
          fieldErrors={fieldErrors}
          onCancel={() => {
            clearErrors()
            setEditingTask(null)
          }}
          onChange={clearErrors}
          onSubmit={(input) => updateExistingTask(editingTask, input)}
        />
      ) : null}
    </main>
  )
}
