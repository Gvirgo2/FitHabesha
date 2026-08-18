import { reportError, reportWarning } from './errorReporting'

export function safeGetItem(key) {
  try {
    return { ok: true, value: localStorage.getItem(key) }
  } catch (error) {
    reportWarning(`Storage read failed for "${key}"`, error)
    return { ok: false, value: null, error }
  }
}

export function safeSetItem(key, value) {
  try {
    localStorage.setItem(key, value)
    return { ok: true }
  } catch (error) {
    reportError(`Storage write failed for "${key}"`, error)
    return { ok: false, error }
  }
}

export function safeRemoveItem(key) {
  try {
    localStorage.removeItem(key)
    return { ok: true }
  } catch (error) {
    reportWarning(`Storage removal failed for "${key}"`, error)
    return { ok: false, error }
  }
}

export function safeGetJson(key, fallback) {
  const result = safeGetItem(key)
  if (!result.ok || result.value === null) {
    return { ...result, value: fallback }
  }

  try {
    return { ok: true, value: JSON.parse(result.value) }
  } catch (error) {
    reportWarning(`Storage JSON parse failed for "${key}"`, error)
    return { ok: false, value: fallback, error }
  }
}
