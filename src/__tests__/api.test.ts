import { describe, it, expect, vi, beforeEach } from 'vitest'
import { login, fetchHistory, deleteHistory } from '../lib/api'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

beforeEach(() => mockFetch.mockReset())

describe('api client', () => {
  it('login sends correct payload', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'tok', user: { id: 1, email: 'a@b.com', name: 'A' } }),
    })
    const result = await login('a@b.com', 'pass')
    expect(result.token).toBe('tok')
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/auth/login'),
      expect.objectContaining({ method: 'POST' })
    )
  })

  it('login throws on non-ok response', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Invalid credentials' }),
    })
    await expect(login('a@b.com', 'wrong')).rejects.toThrow('Invalid credentials')
  })

  it('fetchHistory calls correct endpoint with auth header', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => [] })
    await fetchHistory('mytoken')
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/history'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer mytoken' }),
      })
    )
  })

  it('deleteHistory sends DELETE with auth header', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })
    await deleteHistory(42, 'mytoken')
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/history/42'),
      expect.objectContaining({ method: 'DELETE' })
    )
  })
})
