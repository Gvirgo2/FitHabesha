import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useResourceList } from './useResourceList'

describe('useResourceList', () => {
  it('loads and normalizes the list from the API', async () => {
    const fetchFn = vi.fn().mockResolvedValue({ items: [{ id: 1 }, { id: 2 }] })

    const { result } = renderHook(() =>
      useResourceList(fetchFn, { normalize: (item) => ({ ...item, tagged: true }) })
    )

    expect(result.current.loading).toBe(true)

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items).toEqual([
      { id: 1, tagged: true },
      { id: 2, tagged: true },
    ])
    expect(result.current.source).toBe('api')
    expect(result.current.error).toBeNull()
  })

  it('does not fetch when immediate is false', async () => {
    const fetchFn = vi.fn().mockResolvedValue([{ id: 1 }])

    const { result } = renderHook(() => useResourceList(fetchFn, { immediate: false }))

    expect(result.current.loading).toBe(false)
    expect(fetchFn).not.toHaveBeenCalled()

    await act(async () => {
      await result.current.reload()
    })

    expect(fetchFn).toHaveBeenCalledTimes(1)
    expect(result.current.items).toEqual([{ id: 1 }])
  })

  it('falls back to mock data on failure', async () => {
    const fetchFn = vi.fn().mockRejectedValue({ message: 'offline' })
    const fallbackData = [{ id: 'mock' }]

    const { result } = renderHook(() => useResourceList(fetchFn, { fallbackData }))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items).toEqual(fallbackData)
    expect(result.current.source).toBe('fallback')
    expect(result.current.error).toBe('offline')
  })

  it('empties the list on failure when there is no fallback', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('boom'))

    const { result } = renderHook(() => useResourceList(fetchFn))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items).toEqual([])
    expect(result.current.source).toBe('idle')
    expect(result.current.error).toBe('boom')
  })

  it('reload clears a previous error and uses the latest fetch function', async () => {
    const failing = vi.fn().mockRejectedValue({ message: 'offline' })
    const succeeding = vi.fn().mockResolvedValue([{ id: 5 }])

    const { result, rerender } = renderHook(({ fetchFn }) => useResourceList(fetchFn), {
      initialProps: { fetchFn: failing },
    })

    await waitFor(() => expect(result.current.error).toBe('offline'))

    rerender({ fetchFn: succeeding })
    await act(async () => {
      await result.current.reload()
    })

    expect(succeeding).toHaveBeenCalled()
    expect(result.current.error).toBeNull()
    expect(result.current.items).toEqual([{ id: 5 }])
    expect(result.current.source).toBe('api')
  })
})
