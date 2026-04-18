export type AuthUser = {
  id: number
  email: string
}

export type AuthSession = {
  accessToken: string
  expiresAt: string
  user: AuthUser
}

export type AuthCredentials = {
  email: string
  password: string
}

export type AuthMode = 'login' | 'register'
