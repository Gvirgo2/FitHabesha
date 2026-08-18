import { beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEYS } from '../constants/storage'
import { profileStorage } from './profileStorage'

function seedProfiles(profiles) {
  localStorage.setItem(STORAGE_KEYS.MEMBER_PROFILES, JSON.stringify(profiles))
}

function readProfiles() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.MEMBER_PROFILES) || '{}')
}

beforeEach(() => {
  localStorage.clear()
})

describe('getProfile', () => {
  it('returns the stored profile or null', () => {
    seedProfiles({ u1: { first_name: 'Abebe' } })

    expect(profileStorage.getProfile('u1')).toEqual({ first_name: 'Abebe' })
    expect(profileStorage.getProfile('missing')).toBeNull()
    expect(profileStorage.getProfile('')).toBeNull()
  })

  it('recovers from corrupt storage', () => {
    localStorage.setItem(STORAGE_KEYS.MEMBER_PROFILES, 'not-json')
    expect(profileStorage.getProfile('u1')).toBeNull()
  })
})

describe('saveProfile', () => {
  it('merges into an existing profile and stamps updated_at', () => {
    profileStorage.saveProfile('u1', { first_name: 'Abebe', weight: '70' })
    const saved = profileStorage.saveProfile('u1', { weight: '72' })

    expect(saved).toMatchObject({ first_name: 'Abebe', weight: '72' })
    expect(saved.updated_at).toEqual(expect.any(String))
    expect(readProfiles().u1.weight).toBe('72')
  })

  it('ignores a missing user id', () => {
    expect(profileStorage.saveProfile('', { weight: '70' })).toBeUndefined()
    expect(readProfiles()).toEqual({})
  })
})

describe('mergeWithUser', () => {
  it('returns the user unchanged when there is no stored profile', () => {
    const user = { id: 'u1', email: 'a@b.c' }
    expect(profileStorage.mergeWithUser(user)).toBe(user)
    expect(profileStorage.mergeWithUser(null)).toBeNull()
  })

  it('prefers API values but keeps local-only health fields', () => {
    seedProfiles({
      u1: {
        phone: '0900',
        gender: 'female',
        weight: '70',
        height: '175',
        target_weight: '65',
        specialty: 'Yoga',
      },
    })

    const merged = profileStorage.mergeWithUser({
      id: 'u1',
      email: 'a@b.c',
      phone: '0911',
      specialty: 'Strength',
    })

    expect(merged).toMatchObject({
      phone: '0911',
      specialty: 'Strength',
      gender: 'female',
      weight: '70',
      height: '175',
      target_weight: '65',
    })
  })

  it('resolves the profile by user_id then email', () => {
    seedProfiles({ 'a@b.c': { bio: 'stored bio' } })
    expect(profileStorage.mergeWithUser({ email: 'a@b.c' }).bio).toBe('stored bio')

    seedProfiles({ u9: { bio: 'by user_id' } })
    expect(profileStorage.mergeWithUser({ user_id: 'u9' }).bio).toBe('by user_id')
  })
})

describe('clearTrainerApprovalStatus', () => {
  it('removes only the approval_status field', () => {
    seedProfiles({ u1: { role: 'trainer', approval_status: 'pending', specialty: 'Yoga' } })

    profileStorage.clearTrainerApprovalStatus('u1')

    expect(readProfiles().u1).toEqual({ role: 'trainer', specialty: 'Yoga' })
  })

  it('no-ops for unknown or missing ids', () => {
    seedProfiles({ u1: { role: 'trainer' } })

    profileStorage.clearTrainerApprovalStatus('other')
    profileStorage.clearTrainerApprovalStatus('')

    expect(readProfiles()).toEqual({ u1: { role: 'trainer' } })
  })
})

describe('listTrainersByStatus', () => {
  beforeEach(() => {
    seedProfiles({
      t1: { role: 'trainer', first_name: 'Clara', last_name: 'Redman', email: 'c@r.dev' },
      t2: { role: 'trainer', approval_status: 'pending', firstName: 'Sara', lastName: 'T' },
      m1: { role: 'member', first_name: 'Abebe' },
    })
  })

  it('defaults missing status to approved', () => {
    const approved = profileStorage.listTrainersByStatus('approved')
    expect(approved).toHaveLength(1)
    expect(approved[0]).toMatchObject({ id: 't1', user_id: 't1', name: 'Clara Redman', approval_status: 'approved' })
  })

  it('filters by pending status', () => {
    const pending = profileStorage.listTrainersByStatus('pending')
    expect(pending.map((trainer) => trainer.id)).toEqual(['t2'])
    expect(pending[0].name).toBe('Sara T')
  })

  it('returns every trainer when status is null', () => {
    expect(profileStorage.listTrainersByStatus(null).map((trainer) => trainer.id)).toEqual(['t1', 't2'])
  })
})

describe('saveFromRegistration', () => {
  it('persists registration data plus extras and returns the merged user', () => {
    const result = profileStorage.saveFromRegistration(
      { id: 'u1', email: 'a@b.c', role: 'member' },
      { weight: '70', height: '175' }
    )

    expect(result).toMatchObject({ id: 'u1', email: 'a@b.c', weight: '70', height: '175' })
    expect(readProfiles().u1).toMatchObject({ role: 'member', height: '175' })
  })

  it('returns the user untouched when it has no identifier', () => {
    const user = { role: 'member' }
    expect(profileStorage.saveFromRegistration(user)).toBe(user)
    expect(readProfiles()).toEqual({})
  })
})
