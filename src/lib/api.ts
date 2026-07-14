import type { User, Dialect } from './types'

const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const data = await res.json()
  if (!res.ok) throw new Error((data as { error: string }).error ?? 'Request failed')
  return data as T
}

export async function register(email: string, name: string, password: string) {
  return request<{ token: string; user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, name, password }),
  })
}

export async function login(email: string, password: string) {
  return request<{ token: string; user: User }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function fetchMe(token: string) {
  return request<{ user: User }>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function fetchHistory(token: string) {
  return request<{ id: number; title: string; dialect: Dialect; updated_at: string }[]>(
    '/api/history',
    { headers: { Authorization: `Bearer ${token}` } }
  )
}

export async function fetchConversation(id: string, token: string) {
  return request<{
    id: number
    title: string
    dialect: Dialect
    updated_at: string
    messages: { role: string; content: string }[]
  }>(`/api/history/${id}`, { headers: { Authorization: `Bearer ${token}` } })
}

export async function storeHistory(
  token: string,
  title: string,
  dialect: Dialect,
  messages: { role: string; content: string }[]
) {
  return request<{ id: number }>('/api/history', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title, dialect, messages }),
  })
}

export async function updateHistory(
  id: string | number,
  token: string,
  messages: { role: string; content: string }[]
) {
  return request<{ ok: boolean }>(`/api/history/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ messages }),
  })
}

export async function deleteHistory(id: number, token: string) {
  return request<{ ok: boolean }>(`/api/history/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function streamQuery(
  endpoint: 'generate' | 'optimize',
  payload: { prompt?: string; sql?: string; dialect: Dialect; messages?: { role: string; content: string }[] },
  auth: { type: 'jwt'; token: string } | { type: 'guest'; guestId: string },
  onChunk: (content: string) => void,
  onDone: () => void,
  onError: (msg: string) => void
): void {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (auth.type === 'jwt') headers['Authorization'] = `Bearer ${auth.token}`
  else headers['X-Guest-ID'] = auth.guestId

  fetch(`${BASE}/api/query/${endpoint}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  }).then(async res => {
    if (!res.ok) {
      const data = await res.json()
      if (res.status === 429) onError('limit_reached')
      else onError((data as { error: string }).error ?? 'Request failed')
      return
    }
    const reader = res.body?.getReader()
    const decoder = new TextDecoder()
    if (!reader) { onDone(); return }
    while (true) {
      const { done, value } = await reader.read()
      if (done) { onDone(); break }
      const chunk = decoder.decode(value)
      for (const line of chunk.split('\n')) {
        const trimmed = line.trim()
        if (!trimmed || trimmed === 'data: [DONE]') continue
        if (trimmed.startsWith('data: ')) {
          const data = JSON.parse(trimmed.slice(6))
          if (data.content) onChunk(data.content)
          if (data.error) onError(data.error)
        }
      }
    }
  }).catch(err => onError(err.message ?? 'Network error'))
}
