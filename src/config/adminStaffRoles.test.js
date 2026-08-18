import { describe, expect, it } from 'vitest'
import {
  ADMIN_MEMBER_ROLE,
  ADMIN_REGISTER_ROLES,
  ADMIN_STAFF_ROLES,
  INITIAL_MEMBER_FORM,
  INITIAL_STAFF_FORM,
  buildStaffRegisterPayload,
  validateMemberForm,
  validateRegisterForm,
  validateStaffForm,
} from './adminStaffRoles'

const validStaffForm = {
  role: 'trainer',
  firstName: 'Clara',
  lastName: 'Redman',
  email: 'clara@example.com',
  phone: ' 0911 ',
  password: 'supersecret',
  confirmPassword: 'supersecret',
}

describe('role config', () => {
  it('keeps staff and member roles inside the backend-allowed set', () => {
    for (const role of ADMIN_STAFF_ROLES) {
      expect(ADMIN_REGISTER_ROLES).toContain(role.value)
    }
    expect(ADMIN_REGISTER_ROLES).toContain(ADMIN_MEMBER_ROLE.value)
  })

  it('defaults the initial forms to their own role', () => {
    expect(INITIAL_STAFF_FORM.role).toBe('trainer')
    expect(INITIAL_MEMBER_FORM.role).toBe('member')
    expect(INITIAL_MEMBER_FORM.email).toBe('')
  })
})

describe('validateRegisterForm', () => {
  it('accepts a complete form', () => {
    expect(validateRegisterForm(validStaffForm, ['trainer'])).toBe('')
  })

  it('requires names and email', () => {
    const message = 'First name, last name, and email are required.'
    expect(validateRegisterForm({ ...validStaffForm, firstName: '  ' }, ['trainer'])).toBe(message)
    expect(validateRegisterForm({ ...validStaffForm, lastName: '' }, ['trainer'])).toBe(message)
    expect(validateRegisterForm({ ...validStaffForm, email: undefined }, ['trainer'])).toBe(message)
  })

  it('rejects roles outside the allowed list', () => {
    expect(validateRegisterForm(validStaffForm, ['reception'])).toBe('Invalid role selected.')
  })

  it('enforces password length and confirmation', () => {
    expect(validateRegisterForm({ ...validStaffForm, password: 'short', confirmPassword: 'short' }, ['trainer'])).toBe(
      'Password must be at least 8 characters.'
    )
    expect(validateRegisterForm({ ...validStaffForm, confirmPassword: 'different' }, ['trainer'])).toBe(
      'Passwords do not match.'
    )
  })
})

describe('validateStaffForm / validateMemberForm', () => {
  it('allows only staff roles for staff and member for members', () => {
    expect(validateStaffForm(validStaffForm)).toBe('')
    expect(validateStaffForm({ ...validStaffForm, role: 'reception' })).toBe('')
    expect(validateStaffForm({ ...validStaffForm, role: 'member' })).toBe('Invalid role selected.')

    expect(validateMemberForm({ ...validStaffForm, role: 'member' })).toBe('')
    expect(validateMemberForm(validStaffForm)).toBe('Invalid role selected.')
  })
})

describe('buildStaffRegisterPayload', () => {
  it('maps camelCase form fields to the backend snake_case body', () => {
    expect(buildStaffRegisterPayload(validStaffForm)).toEqual({
      email: 'clara@example.com',
      password: 'supersecret',
      first_name: 'Clara',
      last_name: 'Redman',
      phone: '0911',
      role: 'trainer',
    })
  })

  it('always includes phone so the backend binding is defined', () => {
    expect(buildStaffRegisterPayload({ ...validStaffForm, phone: undefined }).phone).toBe('')
  })
})
