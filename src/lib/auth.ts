const TOKEN_KEY = 'speedql_token'
const GUEST_KEY = 'speedql_guest_id'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}

export function getGuestId(): string {
  let id = sessionStorage.getItem(GUEST_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(GUEST_KEY, id)
  }
  return id
}

/** Decode JWT payload locally (no signature check — just to read claims). */
export function decodeToken(token: string): { sub: number; email: string; name: string; exp: number } | null {
  try {
    const part = token.split('.')[1]
    if (!part) return null
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'))
    const payload = JSON.parse(json)
    if (!payload.exp || payload.exp < Date.now() / 1000) return null  // expired
    return payload
  } catch {
    return null
  }
}
