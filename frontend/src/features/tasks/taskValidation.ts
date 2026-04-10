import type { TaskMutationInput, TaskStatus } from './types/taskTypes'

export type TaskFieldErrors = Record<string, string[]>

export function validateTaskInput(input: TaskMutationInput): TaskFieldErrors {
  const errors: TaskFieldErrors = {}

  if (!input.title.trim()) {
    errors.title = ['Title cannot be empty or whitespace.']
  }

  if (input.status === 'todo' && !input.description?.trim()) {
    errors.description = ['Description is required when status is todo.']
  }

  return errors
}

export function hasTaskValidationErrors(errors: TaskFieldErrors) {
  return Object.keys(errors).length > 0
}

export function getDescriptionHint(
  status: TaskStatus,
  description: string | null | undefined,
) {
  if (status === 'todo') {
    return description?.trim()
      ? 'Description is required for To do tasks and currently satisfied.'
      : 'Description is required when the status is set to To do.'
  }

  const statusLabel = status === 'in_progress' ? 'In progress' : 'Done'

  return description?.trim()
    ? `Description is optional for ${statusLabel} tasks.`
    : `Description is optional when the status is set to ${statusLabel}.`
}
