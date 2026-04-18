import { apiRequest } from './client'
import type {
  AuthCredentials,
  AuthSession,
} from '../features/auth/types/authTypes'

const AUTH_ROUTE = '/api/v1/auth'

export async function register(credentials: AuthCredentials) {
  const response = await apiRequest<AuthSession>(`${AUTH_ROUTE}/register`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  })

  return response.data
}

export async function login(credentials: AuthCredentials) {
  const response = await apiRequest<AuthSession>(`${AUTH_ROUTE}/login`, {
    method: 'POST',
    body: JSON.stringify(credentials),
  })

  return response.data
}

export async function getCurrentUser() {
  const response = await apiRequest<AuthSession['user']>(`${AUTH_ROUTE}/me`)
  return response.data
}
