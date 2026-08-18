import { describe, expect, it } from 'vitest'
import {
  buildForgotPasswordPayload,
  buildResetPasswordPayload,
  getResetPasswordErrorMessage,
  normalizeResetEmail,
  parseResetPasswordParams,
  sanitizeResetToken,
} from './resetPasswordParams'

describe('sanitizeResetToken', () => {
  it('strips prefixes and whitespace', () => {
    expect(sanitizeResetToken('  abc123 ')).toBe('abc123')
    expect(sanitizeResetToken('token: abc123')).toBe('abc123')
    expect(sanitizeResetToken('Token=abc 123')).toBe('abc123')
    expect(sanitizeResetToken(null)).toBe('')
  })
})

describe('normalizeResetEmail', () => {
  it('trims and lowercases', () => {
    expect(normalizeResetEmail('  User@Example.COM ')).toBe('user@example.com')
    expect(normalizeResetEmail(undefined)).toBe('')
  })
})

describe('parseResetPasswordParams', () => {
  it('reads token and email from a query string', () => {
    expect(parseResetPasswordParams('?token=abc123&email=User@Example.com')).toEqual({
      token: 'abc123',
      email: 'user@example.com',
    })
  })

  it('accepts a URLSearchParams instance', () => {
    const params = new URLSearchParams({ resetToken: 'xyz', email: 'a@b.c' })
    expect(parseResetPasswordParams(params)).toEqual({ token: 'xyz', email: 'a@b.c' })
  })

  it('preserves literal "+" characters in tokens', () => {
    expect(parseResetPasswordParams('?token=ab+cd').token).toBe('ab+cd')
  })

  it('falls back to hash params, supporting both #? and # forms', () => {
    expect(parseResetPasswordParams('', '#?token=hashed&email=h@ash.dev')).toEqual({
      token: 'hashed',
      email: 'h@ash.dev',
    })
    expect(parseResetPasswordParams('', '#code=fromhash').token).toBe('fromhash')
  })

  it('prefers an explicit route token', () => {
    expect(parseResetPasswordParams('?token=fromquery', '', ' routeToken ').token).toBe('routeToken')
  })

  it('supports every alias key', () => {
    expect(parseResetPasswordParams('?reset_token=a').token).toBe('a')
    expect(parseResetPasswordParams('?t=b').token).toBe('b')
    expect(parseResetPasswordParams('?e=alias@example.com').email).toBe('alias@example.com')
  })

  it('tolerates malformed encoding and valueless segments', () => {
    expect(parseResetPasswordParams('?token=%E0%A4%A').token).toBe('%E0%A4%A')
    expect(parseResetPasswordParams('?token&email=x@y.z')).toEqual({
      token: '',
      email: 'x@y.z',
    })
  })

  it('returns empty values when nothing is provided', () => {
    expect(parseResetPasswordParams('')).toEqual({ token: '', email: '' })
    expect(parseResetPasswordParams(undefined)).toEqual({ token: '', email: '' })
    expect(parseResetPasswordParams('?')).toEqual({ token: '', email: '' })
  })
})

describe('buildForgotPasswordPayload', () => {
  it('normalizes the email', () => {
    expect(buildForgotPasswordPayload(' A@B.CO ')).toEqual({ email: 'a@b.co' })
  })

  it('throws when the email is missing', () => {
    expect(() => buildForgotPasswordPayload('')).toThrow('Email is required.')
  })
})

describe('buildResetPasswordPayload', () => {
  it('builds a normalized payload', () => {
    expect(
      buildResetPasswordPayload({
        email: ' User@Example.com ',
        token: 'token: abc',
        newPassword: '  supersecret  ',
      })
    ).toEqual({ email: 'user@example.com', token: 'abc', newPassword: 'supersecret' })
  })

  it('requires email, token, and password', () => {
    expect(() => buildResetPasswordPayload({ token: 'a', newPassword: 'supersecret' })).toThrow(
      'Email, token, and new password are required.'
    )
    expect(() => buildResetPasswordPayload({ email: 'a@b.c', newPassword: 'supersecret' })).toThrow(
      'Email, token, and new password are required.'
    )
    expect(() => buildResetPasswordPayload({ email: 'a@b.c', token: 'a' })).toThrow(
      'Email, token, and new password are required.'
    )
  })

  it('enforces a minimum password length', () => {
    expect(() =>
      buildResetPasswordPayload({ email: 'a@b.c', token: 'a', newPassword: 'short' })
    ).toThrow('Password must be at least 8 characters.')
  })
})

describe('getResetPasswordErrorMessage', () => {
  it('expands expired-token errors into actionable guidance', () => {
    expect(getResetPasswordErrorMessage(new Error('Invalid or expired reset token'))).toContain(
      'Request a new reset email'
    )
    expect(getResetPasswordErrorMessage({ message: 'token invalid or expired' })).toContain(
      'Request a new reset email'
    )
  })

  it('passes other messages through and defaults when empty', () => {
    expect(getResetPasswordErrorMessage(new Error('Network down'))).toBe('Network down')
    expect(getResetPasswordErrorMessage('')).toBe('Unable to reset password. Please try again.')
    expect(getResetPasswordErrorMessage(null)).toBe('Unable to reset password. Please try again.')
  })
})
