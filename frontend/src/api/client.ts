export class ApiError extends Error {
  public readonly status: number
  public readonly errors?: Record<string, string[]>

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

type ApiSuccessResponse<T> = {
  message: string
  data: T
}

type ApiErrorResponse = {
  message: string
  errors?: Record<string, string[]>
}

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080'

let accessToken: string | null = null

export function setApiAccessToken(token: string | null) {
  accessToken = token
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiSuccessResponse<T>> {
  const headers = new Headers(init?.headers)
  headers.set('Content-Type', 'application/json')

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  })

  if (!response.ok) {
    const errorPayload = (await tryReadJson<ApiErrorResponse>(
      response,
    )) ?? {
      message: 'The request failed.',
    }

    throw new ApiError(
      errorPayload.message,
      response.status,
      errorPayload.errors,
    )
  }

  const payload = await response.json()
  return payload as ApiSuccessResponse<T>
}

async function tryReadJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T
  } catch {
    return null
  }
}
