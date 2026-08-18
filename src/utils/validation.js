export const MIN_PASSWORD_LENGTH = 8

export const PASSWORD_TOO_SHORT_MESSAGE = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`

export function validatePassword(password) {
  if (!password || password.length < MIN_PASSWORD_LENGTH) {
    return PASSWORD_TOO_SHORT_MESSAGE
  }

  return ''
}

/** Shared password rules for every registration and reset form. */
export function validatePasswordPair(password, confirmPassword) {
  const passwordError = validatePassword(password)
  if (passwordError) return passwordError

  if (password !== confirmPassword) {
    return 'Passwords do not match.'
  }

  return ''
}
