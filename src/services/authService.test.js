import { beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ENDPOINTS } from '../config/api'

vi.mock('./apiClient', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  tokenStorage: {
    getAccessToken: vi.fn(),
    getRefreshToken: vi.fn(),
    setAccessToken: vi.fn(),
    setRefreshToken: vi.fn(),
    clearTokens: vi.fn(),
  },
}))

const { api, tokenStorage } = await import('./apiClient')
const { authService, userStorage } = await import('./authService')

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('userStorage', () => {
  it('round-trips the user and clears it', () => {
    userStorage.setUser({ id: 1, email: 'a@b.c' })
    expect(userStorage.getUser()).toEqual({ id: 1, email: 'a@b.c' })

    userStorage.clearUser()
    expect(userStorage.getUser()).toBeNull()
  })

  it('returns null for corrupt stored JSON', () => {
    localStorage.setItem('auth_user', '{oops')
    expect(userStorage.getUser()).toBeNull()
  })
})

describe('login', () => {
  it('stores camelCase tokens and the merged user', async () => {
    api.post.mockResolvedValue({
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      user: { id: 'u1', email: 'a@b.c', role: 'member' },
    })

    const result = await authService.login({ email: 'a@b.c', password: 'pw' })

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGIN, {
      email: 'a@b.c',
      password: 'pw',
    })
    expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('access-1')
    expect(tokenStorage.setRefreshToken).toHaveBeenCalledWith('refresh-1')
    expect(result.user).toMatchObject({ id: 'u1', role: 'member' })
    expect(userStorage.getUser()).toMatchObject({ id: 'u1' })
  })

  it('accepts snake_case tokens and tolerates a missing refresh token', async () => {
    api.post.mockResolvedValue({ access_token: 'access-2', user: { id: 'u2', role: 'admin' } })

    await authService.login({})

    expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('access-2')
    expect(tokenStorage.setRefreshToken).not.toHaveBeenCalled()
  })

  it('drops stale local trainer approval status', async () => {
    localStorage.setItem(
      'member_profiles',
      JSON.stringify({ u3: { approval_status: 'pending', specialty: 'Yoga' } })
    )
    api.post.mockResolvedValue({ accessToken: 'a', user: { id: 'u3', role: 'trainer' } })

    const result = await authService.login({})

    expect(result.user.approval_status).toBeUndefined()
    expect(result.user.specialty).toBe('Yoga')
  })

  it('throws when the API returns no access token', async () => {
    api.post.mockResolvedValue({ user: { id: 'u4' } })

    await expect(authService.login({})).rejects.toThrow(
      'Login succeeded but no access token was returned.'
    )
    expect(tokenStorage.setAccessToken).not.toHaveBeenCalled()
  })
})

describe('register', () => {
  it('saves the registration profile when a user is returned', async () => {
    api.post.mockResolvedValue({ user: { id: 'u5', email: 'e@f.g', role: 'member' } })

    await authService.register({ email: 'e@f.g' }, { weight: '70' })

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.REGISTER, { email: 'e@f.g' })
    expect(JSON.parse(localStorage.getItem('member_profiles')).u5).toMatchObject({ weight: '70' })
  })

  it('skips profile storage when no user is returned', async () => {
    api.post.mockResolvedValue({ message: 'check your email' })

    await expect(authService.register({})).resolves.toEqual({ message: 'check your email' })
    expect(localStorage.getItem('member_profiles')).toBeNull()
  })
})

describe('logout', () => {
  it('calls GET logout then clears the session', async () => {
    tokenStorage.getAccessToken.mockReturnValue('access')
    api.get.mockResolvedValue({})
    userStorage.setUser({ id: 'u1' })

    await authService.logout()

    expect(api.get).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGOUT)
    expect(api.post).not.toHaveBeenCalled()
    expect(tokenStorage.clearTokens).toHaveBeenCalled()
    expect(userStorage.getUser()).toBeNull()
  })

  it('falls back to POST logout when GET is not found', async () => {
    tokenStorage.getAccessToken.mockReturnValue('access')
    api.get.mockRejectedValue({ status: 404, message: 'not found' })
    api.post.mockResolvedValue({})

    await authService.logout()

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.LOGOUT, {})
    expect(tokenStorage.clearTokens).toHaveBeenCalled()
  })

  it('still clears the session when the API fails', async () => {
    tokenStorage.getAccessToken.mockReturnValue('access')
    api.get.mockRejectedValue({ status: 500, message: 'server error' })
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    userStorage.setUser({ id: 'u1' })

    await authService.logout()

    expect(warn).toHaveBeenCalled()
    expect(tokenStorage.clearTokens).toHaveBeenCalled()
    expect(userStorage.getUser()).toBeNull()
    warn.mockRestore()
  })

  it('skips the API call when there is no access token', async () => {
    tokenStorage.getAccessToken.mockReturnValue(null)

    await authService.logout()

    expect(api.get).not.toHaveBeenCalled()
    expect(tokenStorage.clearTokens).toHaveBeenCalled()
  })
})

describe('getCurrentUser', () => {
  it('returns null without a token or stored user', () => {
    tokenStorage.getAccessToken.mockReturnValue(null)
    expect(authService.getCurrentUser()).toBeNull()

    tokenStorage.getAccessToken.mockReturnValue('access')
    expect(authService.getCurrentUser()).toBeNull()
  })

  it('merges the stored profile into the session user', () => {
    tokenStorage.getAccessToken.mockReturnValue('access')
    userStorage.setUser({ id: 'u1', email: 'a@b.c', role: 'member' })
    localStorage.setItem('member_profiles', JSON.stringify({ u1: { weight: '70' } }))

    expect(authService.getCurrentUser()).toMatchObject({ id: 'u1', weight: '70' })
  })
})

describe('updateProfile', () => {
  it('persists updates and returns the merged user', () => {
    userStorage.setUser({ id: 'u1', email: 'a@b.c', role: 'member' })

    const updated = authService.updateProfile({ phone: '0911', weight: '72' })

    expect(updated).toMatchObject({ phone: '0911', weight: '72' })
    expect(userStorage.getUser()).toMatchObject({ phone: '0911' })
    expect(JSON.parse(localStorage.getItem('member_profiles')).u1).toMatchObject({ weight: '72' })
  })

  it('returns null when there is no stored user', () => {
    expect(authService.updateProfile({ phone: '0911' })).toBeNull()
  })
})

describe('refreshToken', () => {
  it('stores the new access token', async () => {
    tokenStorage.getRefreshToken.mockReturnValue('refresh-1')
    api.post.mockResolvedValue({ accessToken: 'access-new' })

    await authService.refreshToken()

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.REFRESH, { refreshToken: 'refresh-1' })
    expect(tokenStorage.setAccessToken).toHaveBeenCalledWith('access-new')
  })

  it('throws without a refresh token', async () => {
    tokenStorage.getRefreshToken.mockReturnValue(null)
    await expect(authService.refreshToken()).rejects.toThrow('No refresh token available')
  })

  it('throws when the response has no access token', async () => {
    tokenStorage.getRefreshToken.mockReturnValue('refresh-1')
    api.post.mockResolvedValue({})

    await expect(authService.refreshToken()).rejects.toThrow('Token refresh failed.')
  })
})

describe('session helpers', () => {
  it('reports authentication from the access token', () => {
    tokenStorage.getAccessToken.mockReturnValue('access')
    expect(authService.isAuthenticated()).toBe(true)

    tokenStorage.getAccessToken.mockReturnValue(null)
    expect(authService.isAuthenticated()).toBe(false)
  })

  it('clears tokens and the stored user', () => {
    userStorage.setUser({ id: 'u1' })

    authService.clearSession()

    expect(tokenStorage.clearTokens).toHaveBeenCalled()
    expect(userStorage.getUser()).toBeNull()
  })
})

describe('password reset', () => {
  it('posts a normalized forgot-password payload', async () => {
    api.post.mockResolvedValue({ message: 'sent' })

    await authService.forgotPassword('  User@Example.com ')

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, {
      email: 'user@example.com',
    })
  })

  it('posts a normalized reset-password payload', async () => {
    api.post.mockResolvedValue({ message: 'reset' })

    await authService.resetPassword({
      email: 'User@Example.com',
      token: 'token: abc',
      newPassword: 'supersecret',
    })

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
      email: 'user@example.com',
      token: 'abc',
      newPassword: 'supersecret',
    })
  })

  it('rejects invalid reset input before calling the API', async () => {
    await expect(authService.resetPassword({ email: '', token: '', newPassword: '' })).rejects.toThrow(
      'Email, token, and new password are required.'
    )
    expect(api.post).not.toHaveBeenCalled()
  })
})
