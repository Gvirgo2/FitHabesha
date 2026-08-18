import { api } from './apiClient'
import { API_ENDPOINTS } from '../config/api'
import { createResourceService } from './createResourceService'

const members = createResourceService(API_ENDPOINTS.MEMBERS)

export const memberService = {
  getAllMembers: members.getAll,

  getMemberById: members.getById,

  createMember: members.create,

  updateMember: members.update,

  deleteMember: members.remove,

  getMemberProfile: (id) => api.get(API_ENDPOINTS.MEMBERS.PROFILE(id)),

  updateMemberProfile: (id, data) => api.put(API_ENDPOINTS.MEMBERS.PROFILE(id), data),

  getMemberSubscriptions: (memberId) => api.get(members.detailPath(memberId, 'subscriptions')),
}
