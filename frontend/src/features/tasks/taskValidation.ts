import type { TaskMutationInput } from './types/taskTypes'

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
