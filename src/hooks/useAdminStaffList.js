import { adminService } from '../services/adminService'
import { normalizeStaff } from '../utils/apiHelpers'
import { useAdminResourceList } from './useAdminResourceList'

function normalizeStaffList(records) {
  return records.map((record) => normalizeStaff(record))
}

function isLocalStaff(record) {
  return record.role === 'trainer' || record.role === 'reception' || record.role === 'receptionist'
}

const fetchStaff = () => adminService.getStaffList()

/**
 * Loads admin staff from API when available.
 * Falls back to locally saved staff created via POST /admin/register.
 */
export function useAdminStaffList() {
  const { addLocal, ...rest } = useAdminResourceList({
    fetchRecords: fetchStaff,
    normalize: normalizeStaffList,
    isLocalRecord: isLocalStaff,
  })

  return { ...rest, addLocalStaff: addLocal }
}
