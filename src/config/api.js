const rawBase = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL = rawBase ? rawBase.replace(/\/+$/, '') : 'http://localhost:5000'

export function apiUrl(path) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

export function getApiUnavailableMessage() {
  if (import.meta.env.DEV) {
    return `Cannot reach the backend API at ${API_BASE_URL}. Make sure the backend server is running and VITE_API_BASE_URL points to it.`
  }
  return 'Cannot reach the server right now. Please try again in a moment.'
}
