import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Alert } from '../../components/ui/Alert'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { useAuth } from '../../contexts/AuthContext'
import { getDashboardPath } from '../../utils/auth'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isAuthenticated && user) {
      const redirectTo = location.state?.from?.pathname || getDashboardPath(user.role)
      navigate(redirectTo, { replace: true })
    }
  }, [isAuthenticated, user, navigate, location.state])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const loggedInUser = await login({ email, password })
      const redirectTo = location.state?.from?.pathname || getDashboardPath(loggedInUser.role)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to access your dashboard. Manage members, track workouts, and grow your gym business with Fit Habesha."
    >
      <h1 className="text-2xl font-bold text-foreground">Sign in</h1>
      <p className="mt-2 text-sm text-muted">Enter your credentials to continue</p>

      {location.state?.message && (
        <Alert variant="warning" className="mt-4">
          {location.state.message}
        </Alert>
      )}

      {error && <Alert className="mt-4">{error}</Alert>}

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <Input
          label="EMAIL ADDRESS"
          type="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Input
          label="PASSWORD"
          type="password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" className="rounded border-border text-primary focus:ring-primary" />
            Remember me
          </label>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-primary font-medium hover:underline">Create account</Link>
      </p>
    </AuthLayout>
  )
}
