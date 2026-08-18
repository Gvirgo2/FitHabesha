import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../services/adminService', () => ({
  adminService: { getStaffList: vi.fn() },
}))

const { adminService } = await import('../services/adminService')
const { staffStorage } = await import('../services/staffStorage')
const { useAdminStaffList } = await import('./useAdminStaffList')

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('useAdminStaffList', () => {
  it('normalizes API staff merged with local records', async () => {
    staffStorage.add({ id: 'local-1', email: 'local@example.com', role: 'reception' })
    adminService.getStaffList.mockResolvedValue([
      { id: 'api-1', first_name: 'Clara', last_name: 'Redman', role: 'trainer' },
    ])

    const { result } = renderHook(() => useAdminStaffList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.source).toBe('api')
    expect(result.current.items.map((item) => item.id)).toEqual(['api-1', 'local-1'])
    expect(result.current.items[0]).toMatchObject({ name: 'Clara Redman', role: 'trainer' })
    expect(result.current.error).toBeNull()
  })

  it('falls back to locally registered staff and surfaces the error', async () => {
    staffStorage.add({ id: 't1', email: 't@example.com', role: 'trainer' })
    staffStorage.add({ id: 'm1', email: 'm@example.com', role: 'member' })
    adminService.getStaffList.mockRejectedValue({ message: 'Access denied.' })

    const { result } = renderHook(() => useAdminStaffList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.source).toBe('local')
    expect(result.current.items.map((item) => item.id)).toEqual(['t1'])
    expect(result.current.error).toBe('Access denied.')
  })

  it('reports an empty list when the API fails and nothing is stored locally', async () => {
    adminService.getStaffList.mockRejectedValue({ message: 'Access denied.' })

    const { result } = renderHook(() => useAdminStaffList())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items).toEqual([])
    expect(result.current.source).toBe('idle')
    expect(result.current.error).toBe('Access denied.')
  })

  it('addLocalStaff persists the record and reloads', async () => {
    adminService.getStaffList.mockRejectedValue({ message: 'offline' })

    const { result } = renderHook(() => useAdminStaffList())
    await waitFor(() => expect(result.current.loading).toBe(false))

    await act(async () => {
      result.current.addLocalStaff({ id: 'new-1', email: 'new@example.com', role: 'reception' })
    })

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(['new-1']))
    expect(staffStorage.getAll()).toHaveLength(1)
  })
})
