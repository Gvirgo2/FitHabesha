import { useCallback, useEffect, useState } from 'react'
import { staffStorage } from '../services/staffStorage'
import { getApiErrorMessage } from '../utils/apiHelpers'

/**
 * Loads an admin list from the API, falling back to records saved locally
 * via POST /admin/register when the list endpoint is unavailable.
 *
 * @param fetchRecords - loads the remote records
 * @param normalize - maps raw records to view models
 * @param isLocalRecord - picks the locally saved records belonging to this list
 * @param toLocalRecord - shapes a record before it is saved locally
 */
export function useAdminResourceList({
  fetchRecords,
  normalize,
  isLocalRecord,
  toLocalRecord = (record) => record,
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [source, setSource] = useState('idle')

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const apiRecords = await fetchRecords()
      const merged = normalize(staffStorage.mergeWithRemote(normalize(apiRecords)))

      setItems(merged)
      setSource('api')
      return merged
    } catch (err) {
      const message = getApiErrorMessage(err)
      const localItems = normalize(staffStorage.getAll().filter(isLocalRecord))

      setError(message)

      if (localItems.length > 0) {
        setItems(localItems)
        setSource('local')
        return localItems
      }

      setItems([])
      setSource('idle')
      return []
    } finally {
      setLoading(false)
    }
  }, [fetchRecords, normalize, isLocalRecord])

  useEffect(() => {
    reload()
  }, [reload])

  const addLocal = useCallback(
    (user) => {
      staffStorage.add(toLocalRecord(user))
      reload()
    },
    [reload, toLocalRecord]
  )

  return { items, loading, error, source, reload, addLocal }
}
