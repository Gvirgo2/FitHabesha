import { api } from './apiClient'

/**
 * CRUD calls shared by the resource services (members, trainers, equipment, lockers).
 * `endpoints` is one of the `API_ENDPOINTS` groups built by `createCrudEndpoints`.
 */
export function createResourceService(endpoints) {
  return {
    getAll: (params) => api.get(endpoints.LIST, params),
    getById: (id) => api.get(endpoints.DETAIL(id)),
    create: (data) => api.post(endpoints.CREATE, data),
    update: (id, data) => api.put(endpoints.UPDATE(id), data),
    remove: (id) => api.delete(endpoints.DELETE(id)),
    detailPath: (id, suffix) => `${endpoints.DETAIL(id)}/${suffix}`,
  }
}
