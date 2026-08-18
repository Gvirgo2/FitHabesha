import { roleLabels, roleUsers } from '../config/navigation'
import { formatPersonName, getInitialsFromName } from './person'

export const BACKEND_TO_FRONTEND_ROLE = {
  admin: 'admin',
  trainer: 'trainer',
  reception: 'receptionist',
  member: 'member',
}

export const FRONTEND_TO_BACKEND_ROLE = {
  admin: 'admin',
  trainer: 'trainer',
  receptionist: 'reception',
  member: 'member',
}

export function mapBackendRole(role) {
  return BACKEND_TO_FRONTEND_ROLE[role] || role
}

export function getDashboardPath(role) {
  const frontendRole = mapBackendRole(role)
  const paths = {
    admin: '/admin',
    trainer: '/trainer',
    receptionist: '/receptionist',
    member: '/member',
  }
  return paths[frontendRole] || '/login'
}

export function getSettingsPath(role) {
  const frontendRole = mapBackendRole(role)
  return `/${frontendRole}/settings`
}

export function getUserDisplay(user, fallbackRole) {
  if (user) {
    const name = formatPersonName(user) || user.email || 'User'
    const frontendRole = mapBackendRole(user.role)

    return {
      name,
      title: roleLabels[frontendRole] || user.role,
      initials: getInitialsFromName(name),
    }
  }

  return roleUsers[fallbackRole]
}
