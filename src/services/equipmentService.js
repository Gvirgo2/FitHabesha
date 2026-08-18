import { api } from './apiClient'
import { API_ENDPOINTS } from '../config/api'
import { createResourceService } from './createResourceService'

const equipment = createResourceService(API_ENDPOINTS.EQUIPMENT)

export const equipmentService = {
  getAllEquipment: equipment.getAll,

  getEquipmentById: equipment.getById,

  createEquipment: equipment.create,

  updateEquipment: equipment.update,

  deleteEquipment: equipment.remove,

  updateEquipmentStatus: (id, status) => api.patch(equipment.detailPath(id, 'status'), { status }),
}
