import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../../contexts/AuthContext', () => ({
  useAuth: vi.fn(),
}))

const { useAuth } = await import('../../contexts/AuthContext')
const { ProtectedRoute } = await import('./ProtectedRoute')

function renderRoute({ allowedRole, initialPath = '/admin' } = {}) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path={initialPath}
          element={
            <ProtectedRoute allowedRole={allowedRole}>
              <p>protected content</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<p>login page</p>} />
        <Route path="/member" element={<p>member dashboard</p>} />
        <Route path="/receptionist" element={<p>receptionist dashboard</p>} />
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProtectedRoute', () => {
  it('shows a loading state while auth resolves', () => {
    useAuth.mockReturnValue({ loading: true, isAuthenticated: false, user: null })

    renderRoute()

    expect(screen.getByText('Loading...')).toBeTruthy()
  })

  it('redirects unauthenticated users to login', () => {
    useAuth.mockReturnValue({ loading: false, isAuthenticated: false, user: null })

    renderRoute()

    expect(screen.getByText('login page')).toBeTruthy()
  })

  it('renders children when the role matches', () => {
    useAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: 'reception' } })

    renderRoute({ allowedRole: 'receptionist' })

    expect(screen.getByText('protected content')).toBeTruthy()
  })

  it('renders children when no role is required', () => {
    useAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: 'member' } })

    renderRoute()

    expect(screen.getByText('protected content')).toBeTruthy()
  })

  it("redirects to the user's own dashboard on a role mismatch", () => {
    useAuth.mockReturnValue({ loading: false, isAuthenticated: true, user: { role: 'member' } })

    renderRoute({ allowedRole: 'admin' })

    expect(screen.getByText('member dashboard')).toBeTruthy()
  })
})
