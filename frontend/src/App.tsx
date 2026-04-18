import { AuthPanel } from './features/auth/components/AuthPanel'
import { useAuth } from './features/auth/hooks/useAuth'
import { TaskPage } from './features/tasks/components/TaskPage'

function App() {
  const {
    user,
    isCheckingSession,
    isSubmitting,
    error,
    fieldErrors,
    authenticate,
    logout,
    clearAuthError,
  } = useAuth()

  if (isCheckingSession) {
    return (
      <main className="page-shell">
        <div className="notice">Restoring your session...</div>
      </main>
    )
  }

  if (!user) {
    return (
      <AuthPanel
        isSubmitting={isSubmitting}
        error={error}
        fieldErrors={fieldErrors}
        onChange={clearAuthError}
        onSubmit={authenticate}
      />
    )
  }

  return <TaskPage userEmail={user.email} onLogout={logout} />
}

export default App
