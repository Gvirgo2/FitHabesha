export function readAccessToken(response) {
  return response?.accessToken || response?.access_token
}

export function readRefreshToken(response) {
  return response?.refreshToken || response?.refresh_token
}
