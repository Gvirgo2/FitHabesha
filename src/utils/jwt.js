function base64UrlDecode(segment) {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=')
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null

  const segments = token.split('.')
  if (segments.length !== 3) return null

  try {
    const payload = JSON.parse(base64UrlDecode(segments[1]))
    return payload && typeof payload === 'object' ? payload : null
  } catch {
    return null
  }
}

export function isTokenExpired(token, skewSeconds = 30) {
  const claims = decodeToken(token)
  if (!claims || typeof claims.exp !== 'number') return false

  return claims.exp * 1000 <= Date.now() + skewSeconds * 1000
}

export function getTokenRole(token) {
  const claims = decodeToken(token)
  if (!claims) return null

  const role = claims.role || claims.user_role || claims.user?.role
  return typeof role === 'string' ? role : null
}

export function getTokenSubject(token) {
  const claims = decodeToken(token)
  if (!claims) return null

  const subject = claims.sub ?? claims.id ?? claims.user_id ?? claims.userId
  return subject === undefined || subject === null ? null : String(subject)
}
