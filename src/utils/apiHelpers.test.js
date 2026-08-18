import { describe, expect, it } from 'vitest'
import {
  formatPersonName,
  getApiErrorMessage,
  normalizeAdminRegisterResponse,
  normalizeEquipment,
  normalizeListResponse,
  normalizeLocker,
  normalizeMember,
  normalizeRegisteredUser,
  normalizeStaff,
  normalizeTrainer,
} from './apiHelpers'

describe('normalizeListResponse', () => {
  it('returns arrays unchanged', () => {
    const list = [{ id: 1 }]
    expect(normalizeListResponse(list)).toBe(list)
  })

  it('unwraps known list keys', () => {
    expect(normalizeListResponse({ members: [{ id: 1 }] })).toEqual([{ id: 1 }])
    expect(normalizeListResponse({ rows: [{ id: 2 }] })).toEqual([{ id: 2 }])
  })

  it('unwraps nested data envelopes', () => {
    expect(normalizeListResponse({ data: { items: [{ id: 3 }] } })).toEqual([{ id: 3 }])
    expect(normalizeListResponse({ data: [{ id: 4 }] })).toEqual([{ id: 4 }])
  })

  it('returns an empty array for unusable payloads', () => {
    expect(normalizeListResponse(null)).toEqual([])
    expect(normalizeListResponse('nope')).toEqual([])
    expect(normalizeListResponse({ total: 0 })).toEqual([])
  })
})

describe('formatPersonName', () => {
  it('prefers an existing name field', () => {
    expect(formatPersonName({ name: 'Full Name', first_name: 'Ignored' })).toBe('Full Name')
  })

  it('joins snake_case and camelCase name parts', () => {
    expect(formatPersonName({ first_name: 'Abebe', last_name: 'Bikila' })).toBe('Abebe Bikila')
    expect(formatPersonName({ firstName: 'Sara', lastName: 'Tesfaye' })).toBe('Sara Tesfaye')
  })

  it('returns an empty string when nothing is available', () => {
    expect(formatPersonName({})).toBe('')
    expect(formatPersonName(null)).toBe('')
  })
})

describe('normalizeMember', () => {
  it('maps backend fields and keeps the raw record', () => {
    const record = {
      unique_member_id: 'FH-1',
      first_name: 'Abebe',
      last_name: 'Bikila',
      email: 'abebe@example.com',
      phone: '0900',
      membership_type: 'gold',
      assigned_trainer: 'Clara',
      created_at: '2024-03-01T08:00:00.000Z',
      visits_per_month: 0,
    }

    expect(normalizeMember(record)).toMatchObject({
      id: 'FH-1',
      name: 'Abebe Bikila',
      email: 'abebe@example.com',
      phone: '0900',
      membershipType: 'gold',
      trainer: 'Clara',
      status: 'active',
      joinDate: '2024-03-01',
      visitsPerMonth: 0,
      raw: record,
    })
  })

  it('falls back to email, placeholders, and alternative ids', () => {
    expect(normalizeMember({ user_id: 'u1', email: 'only@example.com' })).toMatchObject({
      id: 'u1',
      name: 'only@example.com',
      phone: '—',
      membershipType: '—',
      trainer: '—',
      joinDate: '—',
    })

    expect(normalizeMember({}).name).toBe('Unknown')
    expect(normalizeMember({ plan: 'silver', joinDate: '2024-01-01' })).toMatchObject({
      membershipType: 'silver',
      joinDate: '2024-01-01',
    })
  })
})

describe('normalizeStaff', () => {
  it('defaults role to member and mirrors it as the label', () => {
    expect(normalizeStaff({ email: 'a@b.c' })).toMatchObject({
      id: 'a@b.c',
      role: 'member',
      roleLabel: 'member',
      specialty: '—',
      certification: '—',
      uniqueMemberId: '—',
      status: 'active',
    })
  })

  it('maps trainer fields', () => {
    expect(
      normalizeStaff({
        id: 7,
        role: 'trainer',
        first_name: 'Clara',
        last_name: 'Redman',
        specialty: 'Strength',
        certification: 'NASM',
        unique_member_id: 'FH-7',
        join_date: '2023-11-02',
        status: 'inactive',
      })
    ).toMatchObject({
      id: 'FH-7',
      name: 'Clara Redman',
      role: 'trainer',
      specialty: 'Strength',
      certification: 'NASM',
      uniqueMemberId: 'FH-7',
      joinDate: '2023-11-02',
      status: 'inactive',
    })
  })
})

describe('normalizeTrainer', () => {
  it('derives specialties from a single specialty', () => {
    expect(normalizeTrainer({ id: 1, specialty: 'Yoga' })).toMatchObject({
      specialty: 'Yoga',
      specialties: ['Yoga'],
    })
  })

  it('prefers explicit specialties and alternative metric fields', () => {
    expect(
      normalizeTrainer({
        user_id: 9,
        specialties: ['Cardio', 'HIIT'],
        average_rating: 4.5,
        active_clients: 12,
        total_sessions: 40,
      })
    ).toMatchObject({
      id: 9,
      specialty: 'Cardio',
      specialties: ['Cardio', 'HIIT'],
      rating: 4.5,
      clients: 12,
      sessions: 40,
    })
  })

  it('uses placeholders when metrics are missing', () => {
    expect(normalizeTrainer({})).toMatchObject({
      specialty: '—',
      specialties: [],
      rating: '—',
      clients: '—',
      sessions: '—',
      status: 'active',
    })
  })
})

describe('normalizeEquipment', () => {
  it('maps ids, names, and maintenance dates', () => {
    expect(
      normalizeEquipment({ equipment_id: 'EQ-1', equipment_name: 'Treadmill', last_maintenance: '2024-02-02' })
    ).toMatchObject({
      id: 'EQ-1',
      name: 'Treadmill',
      lastMaintenance: '2024-02-02',
      status: 'available',
      category: '—',
      location: '—',
    })

    expect(normalizeEquipment({ id: 2, name: 'Bike', lastMaintenance: '2024-05-05' })).toMatchObject({
      id: 2,
      name: 'Bike',
      lastMaintenance: '2024-05-05',
    })
  })
})

describe('normalizeLocker', () => {
  it('resolves numbers and member names', () => {
    expect(
      normalizeLocker({ locker_number: 12, member: { first_name: 'Abebe', last_name: 'B' }, status: 'occupied' })
    ).toMatchObject({ id: 12, number: 12, status: 'occupied', member: 'Abebe B' })
  })

  it('falls back to member_name and placeholders', () => {
    expect(normalizeLocker({ number: 3, member_name: 'Sara' })).toMatchObject({
      id: 3,
      number: 3,
      status: 'available',
      member: 'Sara',
    })

    expect(normalizeLocker({ id: 4 }).member).toBe('—')
  })
})

describe('getApiErrorMessage', () => {
  it('prefers message, then error, then the fallback', () => {
    expect(getApiErrorMessage({ message: 'boom' })).toBe('boom')
    expect(getApiErrorMessage({ error: 'nope' })).toBe('nope')
    expect(getApiErrorMessage(null)).toBe('Something went wrong')
    expect(getApiErrorMessage({}, 'custom')).toBe('custom')
  })
})

describe('normalizeRegisteredUser', () => {
  it('fills id/user_id aliases and defaults phone', () => {
    expect(normalizeRegisteredUser({ id: 5, email: 'a@b.c', role: 'member' })).toMatchObject({
      id: 5,
      user_id: 5,
      phone: '',
    })

    expect(normalizeRegisteredUser({ user_id: 6, phone: '0911' })).toMatchObject({
      id: 6,
      user_id: 6,
      phone: '0911',
    })
  })

  it('returns null for non-objects', () => {
    expect(normalizeRegisteredUser(null)).toBeNull()
    expect(normalizeRegisteredUser('user')).toBeNull()
  })
})

describe('normalizeAdminRegisterResponse', () => {
  it('handles a wrapped user payload', () => {
    expect(
      normalizeAdminRegisterResponse({ message: 'Created', user: { id: 1, email: 'a@b.c' } })
    ).toEqual({
      message: 'Created',
      user: { id: 1, user_id: 1, email: 'a@b.c', first_name: undefined, last_name: undefined, role: undefined, phone: '' },
    })
  })

  it('handles a bare INSERT RETURNING row', () => {
    const result = normalizeAdminRegisterResponse({ id: 2, email: 'c@d.e', role: 'trainer' })
    expect(result.message).toBe('User registered successfully.')
    expect(result.user).toMatchObject({ id: 2, user_id: 2, role: 'trainer' })
  })

  it('returns a null user when the payload has no user fields', () => {
    expect(normalizeAdminRegisterResponse({ message: 'ok' })).toEqual({ message: 'ok', user: null })
    expect(normalizeAdminRegisterResponse(null)).toEqual({ user: null, message: '' })
    expect(normalizeAdminRegisterResponse('x')).toEqual({ user: null, message: '' })
  })
})
