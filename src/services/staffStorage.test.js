import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '../constants/storage'
import { staffStorage } from './staffStorage'

function readRegistry() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.ADMIN_STAFF_REGISTRY) || '[]')
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('staffStorage.getAll', () => {
  it('returns an empty array when nothing is stored', () => {
    expect(staffStorage.getAll()).toEqual([])
  })

  it('returns an empty array when the stored value is corrupt', () => {
    localStorage.setItem(STORAGE_KEYS.ADMIN_STAFF_REGISTRY, '{not json')
    expect(staffStorage.getAll()).toEqual([])
  })
})

describe('staffStorage.add', () => {
  it('prepends records and stamps saved_at', () => {
    staffStorage.add({ id: 1, email: 'a@b.c' })
    staffStorage.add({ id: 2, email: 'd@e.f' })

    const stored = readRegistry()
    expect(stored.map((record) => record.id)).toEqual([2, 1])
    expect(stored[0].saved_at).toEqual(expect.any(String))
  })

  it('replaces an existing record with the same id', () => {
    staffStorage.add({ id: 1, email: 'a@b.c', role: 'trainer' })
    staffStorage.add({ id: 1, email: 'a@b.c', role: 'reception' })

    const stored = readRegistry()
    expect(stored).toHaveLength(1)
    expect(stored[0].role).toBe('reception')
  })

  it('identifies records by user_id or email when id is absent', () => {
    staffStorage.add({ user_id: 'u1', email: 'a@b.c' })
    staffStorage.add({ email: 'only@example.com' })

    expect(readRegistry().map((record) => record.id)).toEqual(['only@example.com', 'u1'])
  })

  it('ignores empty input', () => {
    expect(staffStorage.add(null)).toBeNull()
    expect(readRegistry()).toEqual([])
  })
})

describe('staffStorage.mergeWithRemote', () => {
  it('prefers remote records and appends unseen local ones', () => {
    staffStorage.add({ id: 1, email: 'a@b.c', role: 'trainer', source: 'local' })
    staffStorage.add({ id: 2, email: 'd@e.f', role: 'reception', source: 'local' })

    const merged = staffStorage.mergeWithRemote([{ id: 1, email: 'a@b.c', source: 'remote' }])

    expect(merged).toHaveLength(2)
    expect(merged[0].source).toBe('remote')
    expect(merged[1].id).toBe(2)
  })

  it('drops records without an identifier and defaults to local only', () => {
    staffStorage.add({ id: 3, email: 'g@h.i' })

    expect(staffStorage.mergeWithRemote([{ role: 'trainer' }]).map((r) => r.id)).toEqual([3])
    expect(staffStorage.mergeWithRemote().map((r) => r.id)).toEqual([3])
  })
})
