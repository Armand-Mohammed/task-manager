import { useEffect, useState } from 'react'
import { toApiDateValue, toDateInputValue } from '../mappers/taskMappers'
import { getDescriptionHint } from '../taskValidation'
import type { TaskItem, TaskMutationInput, TaskStatus } from '../types/taskTypes'

type EditTaskDialogProps = {
  task: TaskItem
  isSaving: boolean
  error: string | null
  successMessage: string | null
  fieldErrors: Record<string, string[]>
  onCancel: () => void
  onChange: () => void
  onSuccess: () => void
  onSubmit: (input: TaskMutationInput) => Promise<boolean>
}

type EditFormState = {
  title: string
  description: string
  status: TaskStatus
  dueDate: string
}

function createFormState(task: TaskItem): EditFormState {
  return {
    title: task.title,
    description: task.description ?? '',
    status: task.status,
    dueDate: toDateInputValue(task.dueDate),
  }
}

export function EditTaskDialog({
  task,
  isSaving,
  error,
  successMessage,
  fieldErrors,
  onCancel,
  onChange,
  onSuccess,
  onSubmit,
}: EditTaskDialogProps) {
  const [formState, setFormState] = useState<EditFormState>(() =>
    createFormState(task),
  )

  useEffect(() => {
    setFormState(createFormState(task))
  }, [task])

  const updateField = <T extends keyof EditFormState>(
    field: T,
    value: EditFormState[T],
  ) => {
    onChange()
    setFormState((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const updated = await onSubmit({
      title: formState.title,
      description: formState.description.trim() || null,
      status: formState.status,
      dueDate: toApiDateValue(formState.dueDate),
    })

    if (updated) {
      onSuccess()
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation">
      <form
        className="dialog-card dialog-card-wide"
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-task-title"
      >
        <p className="dialog-kicker">Edit task</p>
        <h3 id="edit-task-title">Update task details</h3>
        <p className="dialog-copy">
          Keep the task current without leaving the queue. To do items still
          require a description.
        </p>

        {successMessage ? (
          <div className="notice notice-success" aria-live="polite">
            {successMessage}
          </div>
        ) : null}
        {error ? <div className="notice notice-error">{error}</div> : null}

        <div className="field-grid field-grid-compact">
          <label className="field">
            <span>Title</span>
            <input
              value={formState.title}
              onChange={(event) => updateField('title', event.target.value)}
              placeholder="Refine the task scope"
            />
            {fieldErrors.title ? <small>{fieldErrors.title[0]}</small> : null}
          </label>

          <label className="field">
            <span>Status</span>
            <select
              value={formState.status}
              onChange={(event) =>
                updateField('status', event.target.value as TaskStatus)
              }
            >
              <option value="todo">To do</option>
              <option value="in_progress">In progress</option>
              <option value="done">Done</option>
            </select>
            {fieldErrors.status ? <small>{fieldErrors.status[0]}</small> : null}
          </label>

          <label className="field field-wide">
            <span>Description</span>
            <textarea
              value={formState.description}
              onChange={(event) =>
                updateField('description', event.target.value)
              }
              rows={4}
              placeholder="Add the detail that keeps this task actionable."
            />
            <small className="field-hint">
              {getDescriptionHint(formState.status, formState.description)}
            </small>
            {fieldErrors.description ? (
              <small>{fieldErrors.description[0]}</small>
            ) : null}
          </label>

          <label className="field">
            <span>Due date</span>
            <input
              type="date"
              value={formState.dueDate}
              onChange={(event) => updateField('dueDate', event.target.value)}
            />
          </label>
        </div>

        <div className="dialog-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancel}
            disabled={isSaving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button button-primary"
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
