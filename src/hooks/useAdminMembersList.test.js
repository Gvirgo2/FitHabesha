import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../services/adminService', () => ({
  adminService: { getMembersList: vi.fn() },
}))

const { adminService } = await import('../services/adminService')
const { staffStorage } = await import('../services/staffStorage')
const { useAdminMembersList } = await import('./useAdminMembersList')

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('useAdminMembersList', () => {
  it('normalizes API members merged with local records', async () => {
    staffStorage.add({ id: 'local-1', email: 'local@example.com' })
    adminService.getMembersList.mockResolvedValue([
      { id: 'api-1', first_name: 'Abebe', last_name: 'Bikila' },
    ])

    const { result } = renderHook(() => useAdminMembersList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.source).toBe('api')
    expect(result.current.items.map((item) => item.id)).toEqual(['api-1', 'local-1'])
    expect(result.current.items[0]).toMatchObject({ name: 'Abebe Bikila', role: 'member' })
  })

  it('falls back to local members, ignoring staff records', async () => {
    staffStorage.add({ id: 'm1', email: 'm@example.com' })
    staffStorage.add({ id: 't1', email: 't@example.com', role: 'trainer' })
    adminService.getMembersList.mockRejectedValue({ message: 'Session expired.' })

    const { result } = renderHook(() => useAdminMembersList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.source).toBe('local')
    expect(result.current.items.map((item) => item.id)).toEqual(['m1'])
    expect(result.current.error).toBe('Session expired.')
  })

  it('reports an empty list when the API fails with no local members', async () => {
    adminService.getMembersList.mockRejectedValue({})

    const { result } = renderHook(() => useAdminMembersList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items).toEqual([])
    expect(result.current.source).toBe('idle')
    expect(result.current.error).toBe('Something went wrong')
  })

  it('addLocalMember defaults the role to member and reloads', async () => {
    adminService.getMembersList.mockRejectedValue({ message: 'offline' })

    const { result } = renderHook(() => useAdminMembersList())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      result.current.addLocalMember({ id: 'new-1', email: 'new@example.com' })
    })

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(['new-1']))
    expect(staffStorage.getAll()[0].role).toBe('member')
  })
})
