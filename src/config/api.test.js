import { describe, expect, it } from 'vitest'
import { API_BASE_URL, API_ENDPOINTS } from './api'

describe('API_BASE_URL', () => {
  it('is an absolute URL ending in the API prefix', () => {
    expect(API_BASE_URL).toMatch(/^https?:\/\/.+\/api$/)
  })
})

describe('API_ENDPOINTS', () => {
  it('exposes auth routes under /auth', () => {
    expect(Object.values(API_ENDPOINTS.AUTH).every((path) => path.startsWith('/auth/'))).toBe(true)
  })

  it('builds detail routes for every resource', () => {
    expect(API_ENDPOINTS.USERS.DETAIL(1)).toBe('/users/1')
    expect(API_ENDPOINTS.MEMBERS.PROFILE('m1')).toBe('/members/m1/profile')
    expect(API_ENDPOINTS.TRAINERS.CLIENTS(2)).toBe('/trainers/2/clients')
    expect(API_ENDPOINTS.SUBSCRIPTIONS.UPDATE(3)).toBe('/subscriptions/3')
    expect(API_ENDPOINTS.WORKOUTS.DELETE(4)).toBe('/workouts/4')
    expect(API_ENDPOINTS.MEAL_PLANS.DETAIL(5)).toBe('/meal-plans/5')
    expect(API_ENDPOINTS.CLASSES.UPDATE(6)).toBe('/classes/6')
    expect(API_ENDPOINTS.EQUIPMENT.DETAIL(7)).toBe('/equipment/7')
    expect(API_ENDPOINTS.LOCKERS.DELETE(8)).toBe('/lockers/8')
  })

  it('keeps admin and report routes stable', () => {
    expect(API_ENDPOINTS.ADMIN).toEqual({
      REGISTER: '/admin/register',
      STAFF: '/admin/staff',
      MEMBERS: '/admin/members',
      TRAINERS: '/admin/trainers',
      USERS: '/admin/users',
    })
    expect(API_ENDPOINTS.REPORTS.DASHBOARD).toBe('/reports/dashboard')
    expect(API_ENDPOINTS.CLASSES.BOOKINGS).toBe('/classes/bookings')
  })
})
