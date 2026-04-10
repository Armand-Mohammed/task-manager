import { useState } from 'react'
import { ApiError } from '../../../api/client'
import {
  createTask,
  deleteTask,
  updateTask,
} from '../../../api/tasksApi'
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})

  const runMutation = async (
    updater: Partial<MutationState>,
    action: () => Promise<void>,
  ) => {
    setMutationState((current) => ({ ...current, ...updater }))
    setError(null)
    setFieldErrors({})

    try {
      await action()
      await onSuccess()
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
    runMutation({ create: true }, async () => {
      await createTask(input)
    })

  const updateExistingTask = (task: TaskItem, input: TaskMutationInput) =>
    runMutation({ update: task.id }, async () => {
      await updateTask(task.id, input)
    })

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
    })

  return {
    createNewTask,
    updateExistingTask,
    updateTaskStatus,
    removeTask,
    mutationState,
    error,
    fieldErrors,
    clearErrors: () => {
      setError(null)
      setFieldErrors({})
    },
  }
}
