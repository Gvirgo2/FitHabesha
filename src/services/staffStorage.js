import { STORAGE_KEYS } from '../constants/storage'
import { safeGetJson, safeSetItem } from '../utils/storage'

const STAFF_REGISTRY_KEY = STORAGE_KEYS.ADMIN_STAFF_REGISTRY || 'admin_staff_registry'

function readRegistry() {
  return safeGetJson(STAFF_REGISTRY_KEY, []).value
}

function writeRegistry(items) {
  return safeSetItem(STAFF_REGISTRY_KEY, JSON.stringify(items)).ok
}

function getRecordId(user) {
  return user.id || user.user_id || user.email
}

export const staffStorage = {
  getAll() {
    return readRegistry()
  },

  add(user) {
    if (!user) return null

    const id = getRecordId(user)
    const registry = readRegistry().filter((item) => getRecordId(item) !== id)

    const record = {
      ...user,
      id,
      saved_at: new Date().toISOString(),
    }

    if (!writeRegistry([record, ...registry])) return null
    return record
  },

  mergeWithRemote(remoteItems = []) {
    const localItems = readRegistry()
    const seen = new Set()

    const merged = []

    for (const item of [...remoteItems, ...localItems]) {
      const id = getRecordId(item)
      if (!id || seen.has(id)) continue
      seen.add(id)
      merged.push(item)
    }

    return merged
  },
}
