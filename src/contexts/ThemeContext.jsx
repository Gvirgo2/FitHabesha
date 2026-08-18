import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { reportWarning } from '../utils/errorReporting'
import { safeGetItem, safeSetItem } from '../utils/storage'

const ThemeContext = createContext(undefined)
const STORAGE_KEY = 'fit-habesha-theme'

function getSystemTheme() {
  let media
  try {
    media = window.matchMedia?.('(prefers-color-scheme: dark)')
  } catch (error) {
    reportWarning('Theme system preference lookup failed', error)
    return 'light'
  }

  return media?.matches ? 'dark' : 'light'
}

function getStoredTheme() {
  const result = safeGetItem(STORAGE_KEY)
  return result.ok && result.value ? result.value : 'system'
}

function applyTheme(theme) {
  const resolved = theme === 'system' ? getSystemTheme() : theme
  document.documentElement.classList.toggle('dark', resolved === 'dark')
  document.documentElement.dataset.theme = resolved
  return resolved
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getStoredTheme)
  const [resolvedTheme, setResolvedTheme] = useState(() =>
    applyTheme(getStoredTheme())
  )

  useEffect(() => {
    const nextResolved = applyTheme(theme)
    setResolvedTheme(nextResolved)
    safeSetItem(STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    if (theme !== 'system') return undefined

    let media
    try {
      media = window.matchMedia?.('(prefers-color-scheme: dark)')
    } catch (error) {
      reportWarning('Theme media query setup failed', error)
      return undefined
    }
    if (!media) {
      reportWarning('Theme media query unavailable', new Error('matchMedia is not available.'))
      return undefined
    }

    const handleChange = () => setResolvedTheme(applyTheme('system'))

    media.addEventListener('change', handleChange)
    return () => media.removeEventListener('change', handleChange)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme: () => {
        setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark')
      },
    }),
    [theme, resolvedTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
