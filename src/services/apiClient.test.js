import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_BASE_URL, API_ENDPOINTS } from '../config/api'

const interceptors = { request: [], response: [] }

const instance = vi.fn()
Object.assign(instance, {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
  interceptors: {
    request: { use: (onFulfilled, onRejected) => interceptors.request.push({ onFulfilled, onRejected }) },
    response: { use: (onFulfilled, onRejected) => interceptors.response.push({ onFulfilled, onRejected }) },
  },
})

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => instance),
    post: vi.fn(),
  },
}))

const axios = (await import('axios')).default
const { api, tokenStorage } = await import('./apiClient')

const createConfig = axios.create.mock.calls[0][0]
const requestInterceptor = interceptors.request[0]
const responseInterceptor = interceptors.response[0]

beforeAll(() => {
  Object.defineProperty(window, 'location', { value: { href: '' }, writable: true })
})

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  window.location.href = ''
})

describe('client creation', () => {
  it('configures the base URL and JSON headers', () => {
    expect(createConfig).toMatchObject({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
    })
  })
})

describe('tokenStorage', () => {
  it('stores, reads, and clears both tokens', () => {
    expect(tokenStorage.getAccessToken()).toBeNull()

    tokenStorage.setAccessToken('access-1')
    tokenStorage.setRefreshToken('refresh-1')

    expect(tokenStorage.getAccessToken()).toBe('access-1')
    expect(tokenStorage.getRefreshToken()).toBe('refresh-1')

    tokenStorage.clearTokens()

    expect(tokenStorage.getAccessToken()).toBeNull()
    expect(tokenStorage.getRefreshToken()).toBeNull()
  })
})

describe('request interceptor', () => {
  it('adds the bearer token when one is stored', () => {
    tokenStorage.setAccessToken('access-1')

    const config = requestInterceptor.onFulfilled({ headers: {} })

    expect(config.headers.Authorization).toBe('Bearer access-1')
  })

  it('leaves the config untouched without a token or headers', () => {
    expect(requestInterceptor.onFulfilled({ headers: {} }).headers).toEqual({})

    tokenStorage.setAccessToken('access-1')
    expect(requestInterceptor.onFulfilled({}).headers).toBeUndefined()
  })

  it('rejects request errors', async () => {
    const error = new Error('request failed')
    await expect(requestInterceptor.onRejected(error)).rejects.toBe(error)
  })
})

describe('response interceptor', () => {
  it('passes successful responses through', () => {
    const response = { data: { ok: true } }
    expect(responseInterceptor.onFulfilled(response)).toBe(response)
  })

  it('refreshes the access token once and retries the request on 401', async () => {
    tokenStorage.setRefreshToken('refresh-1')
    axios.post.mockResolvedValue({ data: { accessToken: 'access-2' } })
    instance.mockResolvedValue({ data: 'retried' })

    const originalRequest = { url: '/members', headers: {} }
    const result = await responseInterceptor.onRejected({
      config: originalRequest,
      response: { status: 401 },
    })

    expect(axios.post).toHaveBeenCalledWith(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
      refreshToken: 'refresh-1',
    })
    expect(tokenStorage.getAccessToken()).toBe('access-2')
    expect(originalRequest.headers.Authorization).toBe('Bearer access-2')
    expect(originalRequest._retry).toBe(true)
    expect(result).toEqual({ data: 'retried' })
  })

  it('accepts a snake_case access token from the refresh endpoint', async () => {
    tokenStorage.setRefreshToken('refresh-1')
    axios.post.mockResolvedValue({ data: { access_token: 'access-3' } })
    instance.mockResolvedValue({ data: 'retried' })

    await responseInterceptor.onRejected({ config: { url: '/members' }, response: { status: 401 } })

    expect(tokenStorage.getAccessToken()).toBe('access-3')
  })

  it('clears the session and redirects when refresh fails', async () => {
    tokenStorage.setAccessToken('access-1')
    tokenStorage.setRefreshToken('refresh-1')
    axios.post.mockRejectedValue(new Error('refresh rejected'))

    await expect(
      responseInterceptor.onRejected({ config: { url: '/members' }, response: { status: 401 } })
    ).rejects.toThrow('refresh rejected')

    expect(tokenStorage.getAccessToken()).toBeNull()
    expect(window.location.href).toBe('/login')
  })

  it('clears the session when the refresh response has no token', async () => {
    tokenStorage.setRefreshToken('refresh-1')
    axios.post.mockResolvedValue({ data: {} })

    await expect(
      responseInterceptor.onRejected({ config: { url: '/members' }, response: { status: 401 } })
    ).rejects.toThrow('Token refresh failed.')
    expect(window.location.href).toBe('/login')
  })

  it.each([
    '/auth/logout',
    '/auth/login',
    '/auth/register',
    '/auth/refresh',
    '/auth/forgot-password',
    '/auth/reset-password',
  ])('never refreshes tokens for %s', async (url) => {
    tokenStorage.setRefreshToken('refresh-1')

    await expect(
      responseInterceptor.onRejected({
        config: { url },
        response: { status: 401, data: { error: 'Unauthorized' } },
      })
    ).rejects.toMatchObject({ message: 'Unauthorized', status: 401 })
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('does not retry a request twice', async () => {
    tokenStorage.setRefreshToken('refresh-1')

    await expect(
      responseInterceptor.onRejected({
        config: { url: '/members', _retry: true },
        response: { status: 401, data: {} },
      })
    ).rejects.toMatchObject({ status: 401 })
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('falls through to a normalized error when there is no refresh token', async () => {
    await expect(
      responseInterceptor.onRejected({
        config: { url: '/members' },
        response: { status: 401, data: { message: 'Session expired' } },
      })
    ).rejects.toMatchObject({ message: 'Session expired', status: 401 })
  })

  it('normalizes error payloads, preferring error over message', async () => {
    await expect(
      responseInterceptor.onRejected({
        config: { url: '/members' },
        message: 'Request failed',
        response: { status: 400, data: { error: 'Bad input', message: 'ignored' } },
      })
    ).rejects.toEqual({
      message: 'Bad input',
      status: 400,
      details: { error: 'Bad input', message: 'ignored' },
    })
  })

  it('falls back to the axios message then a default', async () => {
    await expect(
      responseInterceptor.onRejected({ config: {}, message: 'Network Error' })
    ).rejects.toMatchObject({ message: 'Network Error', status: undefined })

    await expect(responseInterceptor.onRejected({})).rejects.toMatchObject({
      message: 'An error occurred',
    })
  })
})

describe('api methods', () => {
  it('unwraps response data for every verb', async () => {
    instance.get.mockResolvedValue({ data: 'get' })
    instance.post.mockResolvedValue({ data: 'post' })
    instance.put.mockResolvedValue({ data: 'put' })
    instance.patch.mockResolvedValue({ data: 'patch' })
    instance.delete.mockResolvedValue({ data: 'delete' })

    await expect(api.get('/members', { page: 2 })).resolves.toBe('get')
    await expect(api.post('/members', { name: 'a' })).resolves.toBe('post')
    await expect(api.put('/members/1', { name: 'b' })).resolves.toBe('put')
    await expect(api.patch('/members/1', { name: 'c' })).resolves.toBe('patch')
    await expect(api.delete('/members/1')).resolves.toBe('delete')

    expect(instance.get).toHaveBeenCalledWith('/members', { params: { page: 2 } })
    expect(instance.post).toHaveBeenCalledWith('/members', { name: 'a' })
  })
})
