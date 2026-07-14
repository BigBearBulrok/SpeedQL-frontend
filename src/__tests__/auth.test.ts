import { describe, it, expect, beforeEach } from 'vitest'
import { getToken, setToken, clearToken, getGuestId } from '../lib/auth'

describe('auth helpers', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('returns null when no token stored', () => {
    expect(getToken()).toBeNull()
  })

  it('stores and retrieves token', () => {
    setToken('abc123')
    expect(getToken()).toBe('abc123')
  })

  it('clears token', () => {
    setToken('abc123')
    clearToken()
    expect(getToken()).toBeNull()
  })

  it('getGuestId returns same UUID on repeated calls', () => {
    const id1 = getGuestId()
    const id2 = getGuestId()
    expect(id1).toBe(id2)
    expect(id1).toMatch(/^[0-9a-f-]{36}$/)
  })
})
