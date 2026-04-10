import { useState } from 'react'
import { ApiError } from '../../../api/client'
import {
  createTask,
  deleteTask,
  updateTask,
} from '../../../api/tasksApi'
import {
  hasTaskValidationErrors,
  validateTaskInput,
} from '../taskValidation'
import type { TaskItem, TaskMutationInput } from '../types/taskTypes'

type MutationState = {
  create: boolean
  update: number | null
  delete: number | null
}

export function useTaskMutations(onSuccess: () => Promise<void>) {
  const [mutationState, setMutationState] = useState<MutationState>({
    create: false,
    update: null,
    delete: null,
  })
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const runMutation = async (
    updater: Partial<MutationState>,
    action: () => Promise<void>,
    successMessage: string,
    input?: TaskMutationInput,
  ) => {
    setMutationState((current) => ({ ...current, ...updater }))
    setError(null)
    setFieldErrors({})
    setSuccessMessage(null)

    if (input) {
      const nextFieldErrors = validateTaskInput(input)
      if (hasTaskValidationErrors(nextFieldErrors)) {
        setFieldErrors(nextFieldErrors)
        setError('Please fix the highlighted fields and try again.')
        setMutationState({
          create: false,
          update: null,
          delete: null,
        })
        return false
      }
    }

    try {
      await action()
      await onSuccess()
      setSuccessMessage(successMessage)
      return true
    } catch (error) {
      if (error instanceof ApiError) {
        setError(error.message)
        setFieldErrors(error.errors ?? {})
      } else {
        setError('The change could not be completed.')
      }

      return false
    } finally {
      setMutationState({
        create: false,
        update: null,
        delete: null,
      })
    }
  }

  const createNewTask = (input: TaskMutationInput) =>
    runMutation(
      { create: true },
      async () => {
      await createTask(input)
      },
      'Task created successfully.',
      input,
    )

  const updateExistingTask = (task: TaskItem, input: TaskMutationInput) =>
    runMutation(
      { update: task.id },
      async () => {
      await updateTask(task.id, input)
      },
      'Task updated successfully.',
      input,
    )

  const updateTaskStatus = (task: TaskItem, status: TaskItem['status']) =>
    updateExistingTask(task, {
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      status,
    })

  const removeTask = (taskId: number) =>
    runMutation({ delete: taskId }, async () => {
      await deleteTask(taskId)
    }, 'Task deleted successfully.')

  return {
    createNewTask,
    updateExistingTask,
    updateTaskStatus,
    removeTask,
    mutationState,
    error,
    successMessage,
    fieldErrors,
    clearValidationState: () => {
      setError(null)
      setFieldErrors({})
    },
    clearFeedback: () => {
      setError(null)
      setFieldErrors({})
      setSuccessMessage(null)
    },
  }
}
