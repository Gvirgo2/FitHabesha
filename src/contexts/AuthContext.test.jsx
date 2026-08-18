import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../services/authService', () => ({
  authService: {
    isAuthenticated: vi.fn(),
    getCurrentUser: vi.fn(),
    clearSession: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    updateProfile: vi.fn(),
    logout: vi.fn(),
    forgotPassword: vi.fn(),
    resetPassword: vi.fn(),
  },
}))

const { authService } = await import('../services/authService')
const { AuthProvider, useAuth } = await import('./AuthContext')

function renderAuth() {
  return renderHook(() => useAuth(), { wrapper: AuthProvider })
}

beforeEach(() => {
  vi.clearAllMocks()
  authService.isAuthenticated.mockReturnValue(false)
})

describe('useAuth outside a provider', () => {
  it('throws', () => {
    expect(() => renderHook(() => useAuth())).toThrow(
      'useAuth must be used within an AuthProvider'
    )
  })
})

describe('initial auth check', () => {
  it('restores an existing session', async () => {
    authService.isAuthenticated.mockReturnValue(true)
    authService.getCurrentUser.mockReturnValue({ id: 'u1', role: 'member' })

    const { result } = renderAuth()

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toEqual({ id: 'u1', role: 'member' })
    expect(result.current.isAuthenticated).toBe(true)
  })

  it('clears the session when the token has no stored user', async () => {
    authService.isAuthenticated.mockReturnValue(true)
    authService.getCurrentUser.mockReturnValue(null)

    const { result } = renderAuth()

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(authService.clearSession).toHaveBeenCalled()
    expect(result.current.user).toBeNull()
  })

  it('stops loading when the auth check throws', async () => {
    authService.isAuthenticated.mockImplementation(() => {
      throw new Error('storage unavailable')
    })
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    const { result } = renderAuth()

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(error).toHaveBeenCalled()
    error.mockRestore()
  })
})

describe('auth actions', () => {
  it('login stores the returned user', async () => {
    authService.login.mockResolvedValue({ user: { id: 'u1', role: 'admin' } })

    const { result } = renderAuth()
    await waitFor(() => expect(result.current.loading).toBe(false))

    let loggedIn
    await act(async () => {
      loggedIn = await result.current.login({ email: 'a@b.c', password: 'pw' })
    })

    expect(loggedIn).toEqual({ id: 'u1', role: 'admin' })
    expect(result.current.user).toEqual({ id: 'u1', role: 'admin' })
  })

  it('register delegates to the service without changing the user', async () => {
    authService.register.mockResolvedValue({ message: 'created' })

    const { result } = renderAuth()
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await expect(result.current.register({ email: 'a@b.c' }, { weight: '70' })).resolves.toEqual({
        message: 'created',
      })
    })

    expect(authService.register).toHaveBeenCalledWith({ email: 'a@b.c' }, { weight: '70' })
    expect(result.current.user).toBeNull()
  })

  it('updateProfile applies the merged user, ignoring null results', async () => {
    authService.updateProfile.mockReturnValue({ id: 'u1', phone: '0911' })

    const { result } = renderAuth()
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      result.current.updateProfile({ phone: '0911' })
    })
    expect(result.current.user).toEqual({ id: 'u1', phone: '0911' })

    authService.updateProfile.mockReturnValue(null)
    await act(async () => {
      result.current.updateProfile({ phone: '0922' })
    })
    expect(result.current.user).toEqual({ id: 'u1', phone: '0911' })
  })

  it('logout clears the user even when the API call fails', async () => {
    authService.isAuthenticated.mockReturnValue(true)
    authService.getCurrentUser.mockReturnValue({ id: 'u1' })
    authService.logout.mockRejectedValue(new Error('offline'))

    const { result } = renderAuth()
    await waitFor(() => expect(result.current.user).toEqual({ id: 'u1' }))

    await act(async () => {
      await expect(result.current.logout()).rejects.toThrow('offline')
    })

    expect(result.current.user).toBeNull()
    expect(result.current.isAuthenticated).toBe(false)
  })

  it('forwards password reset calls', async () => {
    authService.forgotPassword.mockResolvedValue({ message: 'sent' })
    authService.resetPassword.mockResolvedValue({ message: 'reset' })

    const { result } = renderAuth()
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      await expect(result.current.forgotPassword('a@b.c')).resolves.toEqual({ message: 'sent' })
      await expect(result.current.resetPassword({ token: 't' })).resolves.toEqual({
        message: 'reset',
      })
    })

    expect(authService.forgotPassword).toHaveBeenCalledWith('a@b.c')
    expect(authService.resetPassword).toHaveBeenCalledWith({ token: 't' })
  })

  it('refreshUser reloads the user only while authenticated', async () => {
    const { result } = renderAuth()
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      result.current.refreshUser()
    })
    expect(result.current.user).toBeNull()

    authService.isAuthenticated.mockReturnValue(true)
    authService.getCurrentUser.mockReturnValue({ id: 'u2' })

    await act(async () => {
      result.current.refreshUser()
    })
    expect(result.current.user).toEqual({ id: 'u2' })
  })
})
