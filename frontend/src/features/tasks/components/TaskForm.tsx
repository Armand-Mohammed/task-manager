import { useState } from 'react'
import { toApiDateValue } from '../mappers/taskMappers'
import type { TaskMutationInput, TaskStatus } from '../types/taskTypes'

type TaskFormProps = {
  isSubmitting: boolean
  fieldErrors: Record<string, string[]>
  onSubmit: (input: TaskMutationInput) => Promise<boolean>
}

const initialState = {
  title: '',
  description: '',
  status: 'todo' as TaskStatus,
  dueDate: '',
}

export function TaskForm({
  isSubmitting,
  fieldErrors,
  onSubmit,
}: TaskFormProps) {
  const [formState, setFormState] = useState(initialState)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const created = await onSubmit({
      title: formState.title,
      description: formState.description.trim() || null,
      status: formState.status,
      dueDate: toApiDateValue(formState.dueDate),
    })

    if (created) {
      setFormState(initialState)
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-header">
        <div>
          <p className="eyebrow">New task</p>
          <h2>Capture the next thing that matters</h2>
        </div>
        <button className="button button-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : 'Add task'}
        </button>
      </div>

      <div className="field-grid">
        <label className="field">
          <span>Title</span>
          <input
            value={formState.title}
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                title: event.target.value,
              }))
            }
            placeholder="Finish reviewer-ready frontend"
          />
          {fieldErrors.title ? (
            <small>{fieldErrors.title[0]}</small>
          ) : null}
        </label>

        <label className="field">
          <span>Status</span>
          <select
            value={formState.status}
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                status: event.target.value as TaskStatus,
              }))
            }
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
          {fieldErrors.status ? (
            <small>{fieldErrors.status[0]}</small>
          ) : null}
        </label>

        <label className="field field-wide">
          <span>Description</span>
          <textarea
            value={formState.description}
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            rows={4}
            placeholder="Add the detail that makes the task actionable."
          />
          {fieldErrors.description ? (
            <small>{fieldErrors.description[0]}</small>
          ) : null}
        </label>

        <label className="field">
          <span>Due date</span>
          <input
            type="date"
            value={formState.dueDate}
            onChange={(event) =>
              setFormState((current) => ({
                ...current,
                dueDate: event.target.value,
              }))
            }
          />
        </label>
      </div>
    </form>
  )
}
