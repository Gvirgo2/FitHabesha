import { beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ENDPOINTS } from '../config/api'

vi.mock('./apiClient', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

const { api } = await import('./apiClient')
const { adminService } = await import('./adminService')

beforeEach(() => {
  vi.clearAllMocks()
})

describe('registerStaff', () => {
  it('always sends a phone field and normalizes the response', async () => {
    api.post.mockResolvedValue({ id: 3, email: 'a@b.c', role: 'trainer' })

    const result = await adminService.registerStaff({ email: 'a@b.c', role: 'trainer' })

    expect(api.post).toHaveBeenCalledWith(API_ENDPOINTS.ADMIN.REGISTER, {
      email: 'a@b.c',
      role: 'trainer',
      phone: '',
    })
    expect(result.user).toMatchObject({ id: 3, user_id: 3 })
  })
})

describe('getMembers / getTrainers', () => {
  it('applies a default role to each record', async () => {
    api.get.mockResolvedValue({ members: [{ id: 1 }, { id: 2, role: 'trainer' }] })

    await expect(adminService.getMembers()).resolves.toEqual([
      { id: 1, role: 'member' },
      { id: 2, role: 'trainer' },
    ])
    expect(api.get).toHaveBeenCalledWith(API_ENDPOINTS.ADMIN.MEMBERS)
  })

  it('requests the trainers endpoint', async () => {
    api.get.mockResolvedValue([{ id: 9 }])

    await expect(adminService.getTrainers()).resolves.toEqual([{ id: 9, role: 'trainer' }])
    expect(api.get).toHaveBeenCalledWith(API_ENDPOINTS.ADMIN.TRAINERS)
  })

  it('rewrites 401 and 403 errors into admin-specific messages', async () => {
    api.get.mockRejectedValueOnce({ status: 401 })
    await expect(adminService.getMembers()).rejects.toEqual({
      message: 'Your session expired. Please sign in again as admin.',
      status: 401,
    })

    api.get.mockRejectedValueOnce({ status: 403 })
    await expect(adminService.getMembers()).rejects.toEqual({
      message: 'Access denied. Sign in with an admin account to view registered users.',
      status: 403,
    })
  })

  it('passes other errors through untouched', async () => {
    const error = { status: 500, message: 'server error' }
    api.get.mockRejectedValueOnce(error)

    await expect(adminService.getTrainers()).rejects.toBe(error)
  })
})

describe('getMembersList / getTrainersList', () => {
  it('dedupes by id, user_id, or email and drops unidentifiable records', async () => {
    api.get.mockResolvedValue([
      { id: 1, email: 'a@b.c' },
      { id: 1, email: 'a@b.c' },
      { user_id: 2 },
      { email: 'c@d.e' },
      { name: 'no id' },
    ])

    await expect(adminService.getMembersList()).resolves.toEqual([
      { id: 1, email: 'a@b.c', role: 'member' },
      { user_id: 2, role: 'member' },
      { email: 'c@d.e', role: 'member' },
    ])
  })

  it('dedupes trainers too', async () => {
    api.get.mockResolvedValue([{ id: 7 }, { id: 7 }])
    await expect(adminService.getTrainersList()).resolves.toHaveLength(1)
  })
})

describe('getStaffList', () => {
  it('combines trainers with receptionists from the staff endpoint', async () => {
    api.get.mockImplementation((url) => {
      if (url === API_ENDPOINTS.ADMIN.TRAINERS) return Promise.resolve([{ id: 't1' }])
      if (url === API_ENDPOINTS.ADMIN.STAFF) {
        return Promise.resolve([
          { id: 'r1', role: 'reception' },
          { id: 'r2', role: 'receptionist' },
          { id: 'm1', role: 'member' },
        ])
      }
      return Promise.resolve([])
    })

    const staff = await adminService.getStaffList()

    expect(staff.map((record) => record.id)).toEqual(['t1', 'r1', 'r2'])
    expect(api.get).not.toHaveBeenCalledWith(API_ENDPOINTS.ADMIN.USERS)
  })

  it('falls back to the users endpoint when staff is empty', async () => {
    api.get.mockImplementation((url) => {
      if (url === API_ENDPOINTS.ADMIN.TRAINERS) return Promise.resolve([])
      if (url === API_ENDPOINTS.ADMIN.STAFF) return Promise.resolve([])
      return Promise.resolve([{ id: 'r9', role: 'reception' }])
    })

    await expect(adminService.getStaffList()).resolves.toEqual([{ id: 'r9', role: 'reception' }])
    expect(api.get).toHaveBeenCalledWith(API_ENDPOINTS.ADMIN.USERS)
  })

  it('returns partial results when only some endpoints fail', async () => {
    api.get.mockImplementation((url) => {
      if (url === API_ENDPOINTS.ADMIN.TRAINERS) return Promise.reject({ status: 500 })
      if (url === API_ENDPOINTS.ADMIN.STAFF) return Promise.resolve([{ id: 'r1', role: 'reception' }])
      return Promise.resolve([])
    })

    await expect(adminService.getStaffList()).resolves.toEqual([{ id: 'r1', role: 'reception' }])
  })

  it('throws the first error when nothing could be loaded', async () => {
    api.get.mockRejectedValue({ status: 403 })

    await expect(adminService.getStaffList()).rejects.toEqual({
      message: 'Access denied. Sign in with an admin account to view registered users.',
      status: 403,
    })
  })

  it('returns an empty list when every endpoint succeeds with no staff', async () => {
    api.get.mockResolvedValue([])

    await expect(adminService.getStaffList()).resolves.toEqual([])
  })
})
