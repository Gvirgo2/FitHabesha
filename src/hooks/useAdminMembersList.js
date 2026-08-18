import { adminService } from '../services/adminService'
import { normalizeStaff } from '../utils/apiHelpers'
import { useAdminResourceList } from './useAdminResourceList'

function withMemberRole(record) {
  return { ...record, role: record.role || 'member' }
}

function normalizeMemberList(records) {
  return records.map((record) => normalizeStaff(withMemberRole(record)))
}

function isLocalMember(record) {
  return !record.role || record.role === 'member'
}

const fetchMembers = () => adminService.getMembersList()

/**
 * Loads registered members from GET /admin/members.
 * Falls back to members saved locally via POST /admin/register.
 */
export function useAdminMembersList() {
  const { addLocal, ...rest } = useAdminResourceList({
    fetchRecords: fetchMembers,
    normalize: normalizeMemberList,
    isLocalRecord: isLocalMember,
    toLocalRecord: withMemberRole,
  })

  return { ...rest, addLocalMember: addLocal }
}
