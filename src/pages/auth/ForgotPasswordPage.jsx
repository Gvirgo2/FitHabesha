import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Alert } from '../../components/ui/Alert'
import { AuthLayout } from '../../components/auth/AuthLayout'
import { useAuth } from '../../contexts/AuthContext'

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [message, setMessage] = useState('')

  const resetPageLink = useMemo(
    () => `/reset-password?email=${encodeURIComponent(email.trim())}`,
    [email]
  )

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await forgotPassword(email.trim())
      setMessage(
        response.message ||
          'If an account exists for this email, a password reset link has been sent.'
      )
      setSent(true)
    } catch (err) {
      setError(err.message || 'Unable to send reset link. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email linked to your Fit Habesha account and we'll send a password reset link."
      showBackToSignIn
    >
      {sent ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Mail className="size-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Check your email</h1>
          <p className="mt-3 text-sm text-muted leading-relaxed">{message}</p>
          <p className="mt-4 text-sm text-muted">
            Sent to <span className="font-medium text-foreground">{email}</span>
          </p>

          <div className="mt-6 rounded-lg border border-border bg-subtle p-4 text-left text-sm text-muted">
            <p className="font-medium text-foreground mb-1">Next steps</p>
            <ol className="list-decimal list-inside space-y-1">
              <li>Open the reset email from Brevo.</li>
              <li>Click the reset link or copy the token from the email.</li>
              <li>On the reset page, enter the same email, paste the token, and set a new password.</li>
            </ol>
          </div>

          <Link to={resetPageLink} className="block mt-6">
            <Button className="w-full" size="lg">
              Continue to Reset Password
            </Button>
          </Link>
          <Link to="/login" className="block mt-3">
            <Button variant="secondary" className="w-full" size="lg">
              Return to Sign In
            </Button>
          </Link>
        </div>
      ) : (
        <>
          <h1 className="text-2xl font-bold text-foreground">Forgot password?</h1>
          <p className="mt-2 text-sm text-muted">
            Enter your email address and we&apos;ll send a password reset link.
          </p>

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

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            Remember your password?{' '}
            <Link to="/login" className="text-primary font-medium hover:underline">Sign in</Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}
