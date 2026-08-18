// API Configuration
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://gym-management-system-backend-xb5m.onrender.com/api'

/** Standard REST endpoints for a collection resource. */
function createCrudEndpoints(basePath) {
  return {
    LIST: basePath,
    DETAIL: (id) => `${basePath}/${id}`,
    CREATE: basePath,
    UPDATE: (id) => `${basePath}/${id}`,
    DELETE: (id) => `${basePath}/${id}`,
  }
}

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  ADMIN: {
    REGISTER: '/admin/register',
    STAFF: '/admin/staff',
    MEMBERS: '/admin/members',
    TRAINERS: '/admin/trainers',
    USERS: '/admin/users',
  },
  // Users
  USERS: createCrudEndpoints('/users'),
  // Members
  MEMBERS: {
    ...createCrudEndpoints('/members'),
    PROFILE: (id) => `/members/${id}/profile`,
  },
  // Trainers
  TRAINERS: {
    ...createCrudEndpoints('/trainers'),
    CLIENTS: (id) => `/trainers/${id}/clients`,
  },
  // Subscriptions
  SUBSCRIPTIONS: createCrudEndpoints('/subscriptions'),
  // Workouts
  WORKOUTS: createCrudEndpoints('/workouts'),
  // Meal Plans
  MEAL_PLANS: createCrudEndpoints('/meal-plans'),
  // Classes
  CLASSES: {
    ...createCrudEndpoints('/classes'),
    BOOKINGS: '/classes/bookings',
  },
  // Equipment
  EQUIPMENT: createCrudEndpoints('/equipment'),
  // Lockers
  LOCKERS: createCrudEndpoints('/lockers'),
  // Reports & Analytics
  REPORTS: {
    DASHBOARD: '/reports/dashboard',
    REVENUE: '/reports/revenue',
    ATTENDANCE: '/reports/attendance',
  },
}
