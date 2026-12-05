import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; errors?: Record<string, string[]> }>(error)) {
    const firstFieldError = Object.values(error.response?.data.errors ?? {})
      .flat()
      .at(0)

    return firstFieldError
      ?? error.response?.data.message
      ?? 'The request could not be completed. Please try again.'
  }

  return 'The request could not be completed. Please try again.'
}
