import { api } from './apiClient'
import { API_ENDPOINTS } from '../config/api'
import { createResourceService } from './createResourceService'

const trainers = createResourceService(API_ENDPOINTS.TRAINERS)

export const trainerService = {
  getAllTrainers: trainers.getAll,

  getTrainerById: trainers.getById,

  createTrainer: trainers.create,

  updateTrainer: trainers.update,

  deleteTrainer: trainers.remove,

  getTrainerClients: (id) => api.get(API_ENDPOINTS.TRAINERS.CLIENTS(id)),

  getTrainerWorkouts: (id) => api.get(trainers.detailPath(id, 'workouts')),

  getTrainerMealPlans: (id) => api.get(trainers.detailPath(id, 'meal-plans')),
}
