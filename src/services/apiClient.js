import axios from 'axios'
import { API_BASE_URL, API_ENDPOINTS } from '../config/api'
import { STORAGE_KEYS } from '../constants/storage'
import { reportError } from '../utils/errorReporting'
import { safeGetItem, safeRemoveItem, safeSetItem } from '../utils/storage'

export class ApiError extends Error {
  constructor(message, { status, details, cause } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
    this.cause = cause
  }
}

// Token management
const TOKEN_KEY = STORAGE_KEYS.ACCESS_TOKEN
const REFRESH_TOKEN_KEY = STORAGE_KEYS.REFRESH_TOKEN

export const tokenStorage = {
  getAccessToken: () => safeGetItem(TOKEN_KEY).value,
  getRefreshToken: () => safeGetItem(REFRESH_TOKEN_KEY).value,
  setAccessToken: (token) => safeSetItem(TOKEN_KEY, token).ok,
  setRefreshToken: (token) => safeSetItem(REFRESH_TOKEN_KEY, token).ok,
  clearTokens: () => {
    const accessResult = safeRemoveItem(TOKEN_KEY)
    const refreshResult = safeRemoveItem(REFRESH_TOKEN_KEY)
    return accessResult.ok && refreshResult.ok
  },
}

function normalizeApiError(error) {
  if (error instanceof ApiError) return error

  return new ApiError(
    error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      'An error occurred',
    {
      status: error.response?.status || error.status,
      details: error.response?.data || error.details,
      cause: error,
    }
  )
}

function redirectToLogin() {
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken()
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Do not refresh tokens for auth lifecycle endpoints (especially logout).
    const authUrl = originalRequest?.url || ''
    const skipRefresh =
      authUrl.includes('/auth/logout') ||
      authUrl.includes('/auth/login') ||
      authUrl.includes('/auth/register') ||
      authUrl.includes('/auth/refresh') ||
      authUrl.includes('/auth/forgot-password') ||
      authUrl.includes('/auth/reset-password')

    // Handle 401 Unauthorized - try to refresh token
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry && !skipRefresh) {
      originalRequest._retry = true
      try {
        const refreshToken = tokenStorage.getRefreshToken()
        if (!refreshToken) {
          throw new ApiError('Session expired. Please sign in again.', {
            status: 401,
            details: error.response?.data,
            cause: error,
          })
        }

        const response = await axios.post(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
          refreshToken: refreshToken,
        })
        const { accessToken, access_token: accessTokenSnake } = response.data
        const nextAccessToken = accessToken || accessTokenSnake
        if (!nextAccessToken) {
          throw new Error('Token refresh failed.')
        }
        if (!tokenStorage.setAccessToken(nextAccessToken)) {
          throw new ApiError('Unable to save the refreshed access token.', {
            cause: error,
          })
        }

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`
        }
        return apiClient(originalRequest)
      } catch (refreshError) {
        tokenStorage.clearTokens()
        reportError('API token refresh failed', refreshError)
        redirectToLogin()
        return Promise.reject(normalizeApiError(refreshError))
      }
    }

    return Promise.reject(normalizeApiError(error))
  }
)

// API methods
export const api = {
  get: (url, params) =>
    apiClient.get(url, { params }).then((res) => res.data),

  post: (url, data) =>
    apiClient.post(url, data).then((res) => res.data),

  put: (url, data) =>
    apiClient.put(url, data).then((res) => res.data),

  patch: (url, data) =>
    apiClient.patch(url, data).then((res) => res.data),

  delete: (url) =>
    apiClient.delete(url).then((res) => res.data),
}

export default apiClient
