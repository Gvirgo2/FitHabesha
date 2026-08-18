import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./apiClient', () => ({
  api: {
    get: vi.fn().mockResolvedValue('ok'),
    post: vi.fn().mockResolvedValue('ok'),
    put: vi.fn().mockResolvedValue('ok'),
    delete: vi.fn().mockResolvedValue('ok'),
    patch: vi.fn().mockResolvedValue('ok'),
  },
}))

const { api } = await import('./apiClient')
const { memberService } = await import('./memberService')
const { trainerService } = await import('./trainerService')
const { equipmentService } = await import('./equipmentService')
const { lockerService } = await import('./lockerService')

beforeEach(() => {
  vi.clearAllMocks()
})

describe('memberService', () => {
  it('targets the member endpoints', async () => {
    await memberService.getAllMembers()
    expect(api.get).toHaveBeenCalledWith('/members')

    await memberService.getMemberById(1)
    expect(api.get).toHaveBeenCalledWith('/members/1')

    await memberService.createMember({ name: 'a' })
    expect(api.post).toHaveBeenCalledWith('/members', { name: 'a' })

    await memberService.updateMember(1, { name: 'b' })
    expect(api.put).toHaveBeenCalledWith('/members/1', { name: 'b' })

    await memberService.deleteMember(1)
    expect(api.delete).toHaveBeenCalledWith('/members/1')

    await memberService.getMemberProfile(1)
    expect(api.get).toHaveBeenCalledWith('/members/1/profile')

    await memberService.updateMemberProfile(1, { phone: '0911' })
    expect(api.put).toHaveBeenCalledWith('/members/1/profile', { phone: '0911' })

    await memberService.getMemberSubscriptions(1)
    expect(api.get).toHaveBeenCalledWith('/members/1/subscriptions')
  })
})

describe('trainerService', () => {
  it('targets the trainer endpoints', async () => {
    await trainerService.getAllTrainers()
    expect(api.get).toHaveBeenCalledWith('/trainers')

    await trainerService.getTrainerById(2)
    expect(api.get).toHaveBeenCalledWith('/trainers/2')

    await trainerService.createTrainer({ name: 'a' })
    expect(api.post).toHaveBeenCalledWith('/trainers', { name: 'a' })

    await trainerService.updateTrainer(2, { name: 'b' })
    expect(api.put).toHaveBeenCalledWith('/trainers/2', { name: 'b' })

    await trainerService.deleteTrainer(2)
    expect(api.delete).toHaveBeenCalledWith('/trainers/2')

    await trainerService.getTrainerClients(2)
    expect(api.get).toHaveBeenCalledWith('/trainers/2/clients')

    await trainerService.getTrainerWorkouts(2)
    expect(api.get).toHaveBeenCalledWith('/trainers/2/workouts')

    await trainerService.getTrainerMealPlans(2)
    expect(api.get).toHaveBeenCalledWith('/trainers/2/meal-plans')
  })
})

describe('equipmentService', () => {
  it('targets the equipment endpoints', async () => {
    await equipmentService.getAllEquipment()
    expect(api.get).toHaveBeenCalledWith('/equipment')

    await equipmentService.getEquipmentById(3)
    expect(api.get).toHaveBeenCalledWith('/equipment/3')

    await equipmentService.createEquipment({ name: 'Bike' })
    expect(api.post).toHaveBeenCalledWith('/equipment', { name: 'Bike' })

    await equipmentService.updateEquipment(3, { name: 'Rower' })
    expect(api.put).toHaveBeenCalledWith('/equipment/3', { name: 'Rower' })

    await equipmentService.deleteEquipment(3)
    expect(api.delete).toHaveBeenCalledWith('/equipment/3')

    await equipmentService.updateEquipmentStatus(3, 'maintenance')
    expect(api.patch).toHaveBeenCalledWith('/equipment/3/status', { status: 'maintenance' })
  })
})

describe('lockerService', () => {
  it('targets the locker endpoints', async () => {
    await lockerService.getAllLockers()
    expect(api.get).toHaveBeenCalledWith('/lockers')

    await lockerService.getLockerById(4)
    expect(api.get).toHaveBeenCalledWith('/lockers/4')

    await lockerService.createLocker({ number: 4 })
    expect(api.post).toHaveBeenCalledWith('/lockers', { number: 4 })

    await lockerService.updateLocker(4, { status: 'occupied' })
    expect(api.put).toHaveBeenCalledWith('/lockers/4', { status: 'occupied' })

    await lockerService.deleteLocker(4)
    expect(api.delete).toHaveBeenCalledWith('/lockers/4')

    await lockerService.assignLocker(4, 'm1')
    expect(api.post).toHaveBeenCalledWith('/lockers/4/assign', { member_id: 'm1' })

    await lockerService.releaseLocker(4)
    expect(api.post).toHaveBeenCalledWith('/lockers/4/release')
  })
})
