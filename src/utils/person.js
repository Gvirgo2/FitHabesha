/** Display name from any API/profile record shape (snake_case or camelCase). */
export function formatPersonName(record) {
  if (record?.name) return record.name

  return `${record?.first_name || record?.firstName || ''} ${record?.last_name || record?.lastName || ''}`.trim()
}

export function getInitialsFromName(name, fallback = 'U') {
  const initials = String(name || '')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return initials || fallback
}

export function getInitials(firstName, lastName, email) {
  const name = `${firstName || ''} ${lastName || ''}`.trim()
  if (name) return getInitialsFromName(name)

  return email?.slice(0, 2).toUpperCase() || 'U'
}
