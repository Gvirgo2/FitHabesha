import { describe, expect, it } from 'vitest'
import { roleUsers } from '../config/navigation'
import {
  BACKEND_TO_FRONTEND_ROLE,
  FRONTEND_TO_BACKEND_ROLE,
  getDashboardPath,
  getSettingsPath,
  getUserDisplay,
  mapBackendRole,
} from './auth'

describe('role maps', () => {
  it('round-trips every known role', () => {
    for (const [backend, frontend] of Object.entries(BACKEND_TO_FRONTEND_ROLE)) {
      expect(FRONTEND_TO_BACKEND_ROLE[frontend]).toBe(backend)
    }
  })
})

describe('mapBackendRole', () => {
  it('maps reception to receptionist and passes unknown roles through', () => {
    expect(mapBackendRole('reception')).toBe('receptionist')
    expect(mapBackendRole('admin')).toBe('admin')
    expect(mapBackendRole('auditor')).toBe('auditor')
    expect(mapBackendRole(undefined)).toBeUndefined()
  })
})

describe('getDashboardPath', () => {
  it('returns the dashboard route per role', () => {
    expect(getDashboardPath('admin')).toBe('/admin')
    expect(getDashboardPath('trainer')).toBe('/trainer')
    expect(getDashboardPath('reception')).toBe('/receptionist')
    expect(getDashboardPath('member')).toBe('/member')
  })

  it('falls back to /login for unknown roles', () => {
    expect(getDashboardPath('auditor')).toBe('/login')
    expect(getDashboardPath()).toBe('/login')
  })
})

describe('getSettingsPath', () => {
  it('nests settings under the frontend role', () => {
    expect(getSettingsPath('reception')).toBe('/receptionist/settings')
    expect(getSettingsPath('member')).toBe('/member/settings')
  })
})

describe('getUserDisplay', () => {
  it('derives name, title, and initials from snake_case fields', () => {
    expect(
      getUserDisplay({
        first_name: 'Abebe',
        last_name: 'Bikila',
        role: 'reception',
      })
    ).toEqual({ name: 'Abebe Bikila', title: 'Front Desk Staff', initials: 'AB' })
  })

  it('supports camelCase fields and falls back to email', () => {
    expect(getUserDisplay({ firstName: 'Sara', lastName: 'Tesfaye', role: 'admin' })).toEqual({
      name: 'Sara Tesfaye',
      title: 'System Admin',
      initials: 'ST',
    })

    expect(getUserDisplay({ email: 'solo@example.com', role: 'member' })).toEqual({
      name: 'solo@example.com',
      title: 'Active Member',
      initials: 'S',
    })
  })

  it('uses the raw role as title when it has no label', () => {
    expect(getUserDisplay({ first_name: 'Ann', last_name: 'Lee', role: 'auditor' }).title).toBe(
      'auditor'
    )
  })

  it('falls back to the demo user for the given role when there is no user', () => {
    expect(getUserDisplay(null, 'trainer')).toEqual(roleUsers.trainer)
    expect(getUserDisplay(null, 'nobody')).toBeUndefined()
  })
})
