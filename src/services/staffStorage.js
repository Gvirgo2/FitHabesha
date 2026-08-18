import { STORAGE_KEYS } from '../constants/storage'
import { dedupeById, getRecordId } from '../utils/records'
import { readJson, writeJson } from '../utils/storage'

const STAFF_REGISTRY_KEY = STORAGE_KEYS.ADMIN_STAFF_REGISTRY || 'admin_staff_registry'

function readRegistry() {
  return readJson(STAFF_REGISTRY_KEY, [])
}

function writeRegistry(items) {
  writeJson(STAFF_REGISTRY_KEY, items)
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

    writeRegistry([record, ...registry])
    return record
  },

  mergeWithRemote(remoteItems = []) {
    return dedupeById([...remoteItems, ...readRegistry()])
  },
}
