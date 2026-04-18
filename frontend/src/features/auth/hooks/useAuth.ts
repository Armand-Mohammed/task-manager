import { useCallback, useEffect, useState } from 'react'
import { ApiError, setApiAccessToken } from '../../../api/client'
import {
  getCurrentUser,
  login as loginRequest,
  register as registerRequest,
} from '../../../api/authApi'
import type {
  AuthCredentials,
  AuthMode,
  AuthSession,
  AuthUser,
} from '../types/authTypes'

const STORAGE_KEY = 'task-manager.auth-session'

type AuthState = {
  user: AuthUser | null
  isCheckingSession: boolean
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]>
}

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(() =>
    readStoredSession(),
  )
  const [state, setState] = useState<AuthState>({
    user: session?.user ?? null,
    isCheckingSession: Boolean(session),
    isSubmitting: false,
    error: null,
    fieldErrors: {},
  })

  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setApiAccessToken(null)
    setSession(null)
    setState({
      user: null,
      isCheckingSession: false,
      isSubmitting: false,
      error: null,
      fieldErrors: {},
    })
  }, [])

  const authenticate = useCallback(async (
    mode: AuthMode,
    credentials: AuthCredentials,
  ) => {
    setState((current) => ({
      ...current,
      isSubmitting: true,
      error: null,
      fieldErrors: {},
    }))

    try {
      const nextSession =
        mode === 'register'
          ? await registerRequest(credentials)
          : await loginRequest(credentials)

      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
      setSession(nextSession)
      setState({
        user: nextSession.user,
        isCheckingSession: false,
        isSubmitting: false,
        error: null,
        fieldErrors: {},
      })

      return true
    } catch (error) {
      setState((current) => ({
        ...current,
        isSubmitting: false,
        error:
          error instanceof ApiError
            ? error.message
            : 'Authentication could not be completed.',
        fieldErrors: error instanceof ApiError ? error.errors ?? {} : {},
      }))

      return false
    }
  }, [])

  useEffect(() => {
    setApiAccessToken(session?.accessToken ?? null)
  }, [session])

  useEffect(() => {
    if (!session) {
      return
    }

    let isMounted = true

    async function verifySession() {
      if (new Date(session!.expiresAt) <= new Date()) {
        clearSession()
        return
      }

      try {
        const user = await getCurrentUser()

        if (isMounted) {
          setState((current) => ({
            ...current,
            user,
            isCheckingSession: false,
            error: null,
          }))
        }
      } catch {
        if (isMounted) {
          clearSession()
        }
      }
    }

    void verifySession()

    return () => {
      isMounted = false
    }
  }, [clearSession, session])

  return {
    user: state.user,
    isCheckingSession: state.isCheckingSession,
    isSubmitting: state.isSubmitting,
    error: state.error,
    fieldErrors: state.fieldErrors,
    authenticate,
    logout: clearSession,
    clearAuthError: () =>
      setState((current) => ({
        ...current,
        error: null,
        fieldErrors: {},
      })),
  }
}

function readStoredSession(): AuthSession | null {
  try {
    const storedValue = localStorage.getItem(STORAGE_KEY)
    if (!storedValue) {
      return null
    }

    const session = JSON.parse(storedValue) as AuthSession
    return session.accessToken && session.user ? session : null
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}
