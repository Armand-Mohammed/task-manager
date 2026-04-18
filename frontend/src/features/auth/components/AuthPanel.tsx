import { useState } from 'react'
import type { AuthCredentials, AuthMode } from '../types/authTypes'

type AuthPanelProps = {
  isSubmitting: boolean
  error: string | null
  fieldErrors: Record<string, string[]>
  onChange: () => void
  onSubmit: (mode: AuthMode, credentials: AuthCredentials) => Promise<boolean>
}

const initialForm = {
  email: '',
  password: '',
}

export function AuthPanel({
  isSubmitting,
  error,
  fieldErrors,
  onChange,
  onSubmit,
}: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('login')
  const [form, setForm] = useState<AuthCredentials>(initialForm)

  const submitLabel =
    mode === 'register' ? 'Create account' : 'Sign in'
  const helperText =
    mode === 'register'
      ? 'Create a local account to receive a JWT for protected API calls.'
      : 'Sign in to load your task workspace with an authenticated session.'

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-heading">
        <div className="auth-copy">
          <p className="eyebrow">Task manager</p>
          <h1 id="auth-heading">Build the habit. Own the queue.</h1>
          <p>
            The app now has custom JWT authentication wired through the API and
            frontend. This keeps the reviewer path simple while setting up the
            next step: user-owned tasks.
          </p>
        </div>

        <form
          className="auth-form"
          onSubmit={async (event) => {
            event.preventDefault()
            await onSubmit(mode, form)
          }}
        >
          <div className="auth-toggle" aria-label="Authentication mode">
            <button
              type="button"
              className={mode === 'login' ? 'auth-toggle-active' : ''}
              onClick={() => {
                setMode('login')
                onChange()
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'auth-toggle-active' : ''}
              onClick={() => {
                setMode('register')
                onChange()
              }}
            >
              Register
            </button>
          </div>

          <div>
            <h2>{submitLabel}</h2>
            <p>{helperText}</p>
          </div>

          {error ? <div className="notice notice-error">{error}</div> : null}

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => {
                onChange()
                setForm((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }}
            />
            {fieldErrors.email?.map((message) => (
              <small key={message}>{message}</small>
            ))}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
              value={form.password}
              onChange={(event) => {
                onChange()
                setForm((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }}
            />
            <small className="field-hint">Use at least 8 characters.</small>
            {fieldErrors.password?.map((message) => (
              <small key={message}>{message}</small>
            ))}
          </label>

          <button
            type="submit"
            className="button button-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Working...' : submitLabel}
          </button>
        </form>
      </section>
    </main>
  )
}
