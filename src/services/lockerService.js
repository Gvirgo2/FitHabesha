import { api } from './apiClient'
import { API_ENDPOINTS } from '../config/api'
import { createResourceService } from './createResourceService'

const lockers = createResourceService(API_ENDPOINTS.LOCKERS)

export const lockerService = {
  getAllLockers: lockers.getAll,

  getLockerById: lockers.getById,

  createLocker: lockers.create,

  updateLocker: lockers.update,

  deleteLocker: lockers.remove,

  assignLocker: (id, memberId) =>
    api.post(lockers.detailPath(id, 'assign'), { member_id: memberId }),

  releaseLocker: (id) => api.post(lockers.detailPath(id, 'release')),
}
