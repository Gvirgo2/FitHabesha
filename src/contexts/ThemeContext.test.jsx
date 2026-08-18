import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider, useTheme } from './ThemeContext'

const listeners = new Set()
let prefersDark = false

function mockMatchMedia() {
  window.matchMedia = vi.fn(() => ({
    get matches() {
      return prefersDark
    },
    addEventListener: (_event, handler) => listeners.add(handler),
    removeEventListener: (_event, handler) => listeners.delete(handler),
  }))
}

beforeEach(() => {
  localStorage.clear()
  listeners.clear()
  prefersDark = false
  document.documentElement.className = ''
  delete document.documentElement.dataset.theme
  mockMatchMedia()
})

afterEach(() => {
  vi.restoreAllMocks()
})

function renderTheme() {
  return renderHook(() => useTheme(), { wrapper: ThemeProvider })
}

describe('useTheme outside a provider', () => {
  it('throws', () => {
    expect(() => renderHook(() => useTheme())).toThrow('useTheme must be used within ThemeProvider')
  })
})

describe('ThemeProvider', () => {
  it('defaults to system and resolves from the media query', () => {
    prefersDark = true

    const { result } = renderTheme()

    expect(result.current.theme).toBe('system')
    expect(result.current.resolvedTheme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
  })

  it('restores and persists the stored theme', () => {
    localStorage.setItem('fit-habesha-theme', 'light')

    const { result } = renderTheme()
    expect(result.current.resolvedTheme).toBe('light')

    act(() => {
      result.current.setTheme('dark')
    })

    expect(result.current.resolvedTheme).toBe('dark')
    expect(localStorage.getItem('fit-habesha-theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('follows system changes only while on the system theme', () => {
    const { result } = renderTheme()
    expect(listeners.size).toBe(1)

    prefersDark = true
    act(() => {
      listeners.forEach((handler) => handler())
    })
    expect(result.current.resolvedTheme).toBe('dark')

    act(() => {
      result.current.setTheme('light')
    })
    expect(listeners.size).toBe(0)
    expect(result.current.resolvedTheme).toBe('light')
  })

  it('toggleTheme flips based on the applied class', () => {
    const { result } = renderTheme()

    act(() => {
      result.current.toggleTheme()
    })
    expect(result.current.theme).toBe('dark')

    act(() => {
      result.current.toggleTheme()
    })
    expect(result.current.theme).toBe('light')
  })
})
