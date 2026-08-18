import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { BrandMark } from '../brand/BrandMark'
import { ThemeToggle } from '../ui/ThemeToggle'

/** Split-screen shell shared by the sign-in and password-reset pages. */
export function AuthLayout({ title, description, showBackToSignIn = false, children }) {
  return (
    <div className="min-h-screen flex bg-bg">
      <div className="hidden lg:flex lg:w-1/2 bg-dark items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark/95 to-dark/80" />
        <div className="relative max-w-md">
          <BrandMark theme="dark" className="mb-8" />
          <h2 className="text-3xl font-bold text-white mb-4">{title}</h2>
          <p className="text-gray-400 leading-relaxed">{description}</p>
        </div>
      </div>

      <div className="relative flex w-full lg:w-1/2 items-center justify-center p-6">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md">
          {showBackToSignIn && (
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors mb-8"
            >
              <ArrowLeft className="size-4" />
              Back to sign in
            </Link>
          )}

          <div className="lg:hidden mb-8">
            <BrandMark />
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}
