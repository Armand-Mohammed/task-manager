import { useMemo, useState } from 'react'
import { DeleteTaskDialog } from './DeleteTaskDialog'
import { EditTaskDialog } from './EditTaskDialog'
import { TaskFilterBar } from './TaskFilterBar'
import { TaskForm } from './TaskForm'
import { TaskList } from './TaskList'
import { TaskPagination } from './TaskPagination'
import { useTaskFilters } from '../hooks/useTaskFilters'
import { useTaskMutations } from '../hooks/useTaskMutations'
import { useTasks } from '../hooks/useTasks'
import type { TaskItem } from '../types/taskTypes'

type TaskPageProps = {
  userEmail: string
  onLogout: () => void
}

export function TaskPage({ userEmail, onLogout }: TaskPageProps) {
  const [pendingDelete, setPendingDelete] = useState<TaskItem | null>(null)
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null)
  const {
    selectedStatus,
    setSelectedStatus,
    search,
    setSearch,
    sortBy,
    setSortBy,
    page,
    setPage,
    pageSize,
    setPageSize,
  } = useTaskFilters()
  const taskQuery = useMemo(
    () => ({
      status: selectedStatus,
      search,
      sortBy,
      page,
      pageSize,
    }),
    [page, pageSize, search, selectedStatus, sortBy],
  )
  const { taskList, isLoading, error, reloadTasks } = useTasks(taskQuery, setPage)
  const {
    createNewTask,
    updateExistingTask,
    updateTaskStatus,
    removeTask,
    mutationState,
    error: mutationError,
    successMessage,
    fieldErrors,
    clearFeedback,
    clearValidationState,
  } = useTaskMutations(reloadTasks)

  const tasks = taskList.items
  const taskCounts = taskList.statusCounts
  const openTasks = useMemo(
    () => taskCounts.todo + taskCounts.in_progress,
    [taskCounts.in_progress, taskCounts.todo],
  )

  return (
    <main className="page-shell">
      <nav className="session-bar" aria-label="Current session">
        <span>Signed in as {userEmail}</span>
        <button type="button" className="button button-ghost" onClick={onLogout}>
          Log out
        </button>
      </nav>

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
            <strong>{taskCounts.all}</strong>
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
        successMessage={mutationState.create ? null : successMessage}
        fieldErrors={fieldErrors}
        onChange={clearFeedback}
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
              clearFeedback()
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
          search={search}
          sortBy={sortBy}
          pageSize={pageSize}
          onSelect={setSelectedStatus}
          onSearchChange={setSearch}
          onSortChange={setSortBy}
          onPageSizeChange={setPageSize}
        />

        {error ? <div className="notice notice-error">{error}</div> : null}
        {mutationError && !editingTask && !mutationState.create ? (
          <div className="notice notice-error">{mutationError}</div>
        ) : null}
        {successMessage && !editingTask && !mutationState.create ? (
          <div className="notice notice-success" aria-live="polite">
            {successMessage}
          </div>
        ) : null}

        {isLoading ? <div className="notice">Loading tasks...</div> : null}

        {!isLoading && !error && tasks.length === 0 ? (
          <div className="empty-state">
            <h3>{taskCounts.all === 0 ? 'No tasks yet' : 'No tasks match this filter'}</h3>
            <p>
            {taskCounts.all === 0
                ? 'Add the first task above to start building out the reviewer-ready workflow.'
                : 'Try a different search, status filter, or sort order.'}
            </p>
            {taskCounts.all > 0 ? (
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setSelectedStatus('all')}
              >
                Show all tasks
              </button>
            ) : null}
          </div>
        ) : null}

        {!isLoading && !error && tasks.length > 0 ? (
          <>
            <TaskList
              tasks={tasks}
              updatingTaskId={mutationState.update}
              deletingTaskId={mutationState.delete}
              onEditClick={(task) => {
                clearFeedback()
                setEditingTask(task)
              }}
              onStatusChange={(task, status) => updateTaskStatus(task, status)}
              onDeleteClick={setPendingDelete}
            />
            <TaskPagination
              page={taskList.page}
              totalPages={taskList.totalPages}
              totalItems={taskList.totalItems}
              onPageChange={setPage}
            />
          </>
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
          successMessage={
            mutationState.update === editingTask.id ? null : successMessage
          }
          fieldErrors={fieldErrors}
          onCancel={() => {
            clearFeedback()
            setEditingTask(null)
          }}
          onChange={clearValidationState}
          onSuccess={() => {
            clearValidationState()
            setEditingTask(null)
          }}
          onSubmit={(input) => updateExistingTask(editingTask, input)}
        />
      ) : null}
    </main>
  )
}
