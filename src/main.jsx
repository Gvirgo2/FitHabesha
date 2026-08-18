import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { ErrorBoundary } from './components/feedback/ErrorBoundary'
import { reportError } from './utils/errorReporting'

window.addEventListener('unhandledrejection', (event) => {
  reportError('Unhandled promise rejection', event.reason)
})

window.addEventListener('error', (event) => {
  reportError('Unhandled error', event.error || event.message)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)
