import { useCallback, useEffect, useState } from 'react'
import { adminService } from '../services/adminService'
import { staffStorage } from '../services/staffStorage'
import { getApiErrorMessage, normalizeStaff } from '../utils/apiHelpers'
import { reportError } from '../utils/errorReporting'

function normalizeStaffList(records) {
  return records.map((record) => normalizeStaff(record))
}

/**
 * Loads admin staff from API when available.
 * Falls back to locally saved staff created via POST /admin/register.
 */
export function useAdminStaffList() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [errorDetail, setErrorDetail] = useState(null)
  const [source, setSource] = useState('idle')

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    setErrorDetail(null)

    try {
      const apiRecords = await adminService.getStaffList()
      const normalized = normalizeStaffList(apiRecords)
      const merged = normalizeStaffList(staffStorage.mergeWithRemote(normalized))

      setItems(merged)
      setSource('api')
      return merged
    } catch (err) {
      const message = getApiErrorMessage(err)
      setErrorDetail(err)
      reportError('Admin staff list reload failed', err)
      const localItems = normalizeStaffList(
        staffStorage.getAll().filter(
          (record) =>
            record.role === 'trainer' ||
            record.role === 'reception' ||
            record.role === 'receptionist'
        )
      )

      if (localItems.length > 0) {
        setItems(localItems)
        setSource('local')
        setError(message)
        throw err
      }

      setItems([])
      setSource('idle')
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const addLocalStaff = useCallback(
    async (user) => {
      const saved = staffStorage.add(user)
      if (!saved) {
        const saveError = new Error('Unable to save staff locally.')
        setError(saveError.message)
        setErrorDetail(saveError)
        return false
      }

      try {
        await reload()
        return true
      } catch {
        return false
      }
    },
    [reload]
  )

  return { items, loading, error, errorDetail, source, reload, addLocalStaff }
}
