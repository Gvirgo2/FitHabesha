import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Alert } from '../../components/ui/Alert'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { useAuth } from '../../contexts/AuthContext'
import {
  buildResetPasswordPayload,
  getResetPasswordErrorMessage,
  parseResetPasswordParams,
} from '../../utils/resetPasswordParams'
import { validatePasswordPair } from '../../utils/validation'

export function ResetPasswordPage() {
  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const { token: routeToken } = useParams()
  const [searchParams] = useSearchParams()

  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const parsed = parseResetPasswordParams(searchParams, window.location.hash, routeToken)
    if (parsed.email) setEmail(parsed.email)
    if (parsed.token) setToken(parsed.token)
  }, [searchParams, routeToken])

  const tokenFromUrl = useMemo(
    () => parseResetPasswordParams(searchParams, window.location.hash, routeToken).token,
    [searchParams, routeToken]
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const passwordError = validatePasswordPair(newPassword, confirmPassword)
    if (passwordError) {
      setError(passwordError)
      return
    }

    if (!token.trim()) {
      setError('Reset token is missing. Copy the token from your email and paste it below.')
      return
    }

    if (!email.trim()) {
      setError('Email is required.')
      return
    }

    setLoading(true)

    try {
      const payload = buildResetPasswordPayload({
        email,
        token,
        newPassword,
      })
      const response = await resetPassword(payload)
      setMessage(response.message || 'Password updated successfully.')
      setSuccess(true)
    } catch (err) {
      setError(getResetPasswordErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create a new password"
      description="Use the reset token from your email together with your account email address."
      showBackToSignIn
    >
      {success ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-green-500/10 text-green-500">
            <CheckCircle2 className="size-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Password updated</h1>
          <p className="mt-3 text-sm text-muted leading-relaxed">{message}</p>
          <Button className="w-full mt-8" size="lg" onClick={() => navigate('/login')}>
            Sign In
          </Button>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-foreground">Reset password</h1>
          <p className="mt-2 text-sm text-muted">
            Paste the token from your reset email, then choose a new password.
          </p>

          {tokenFromUrl && (
            <Alert variant="info" className="mt-4">
              Reset token detected from your email link.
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
              label="RESET TOKEN"
              type="text"
              placeholder="Paste token from your email"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              autoComplete="one-time-code"
            />

            <Input
              label="NEW PASSWORD"
              type="password"
              placeholder="Minimum 8 characters"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="CONFIRM PASSWORD"
              type="password"
              placeholder="Re-enter password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Updating...' : 'Update Password'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Need a new link?{' '}
            <Link to="/forgot-password" className="text-primary font-medium hover:underline">
              Request reset again
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}
