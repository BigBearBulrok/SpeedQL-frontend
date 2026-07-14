import { useEffect, useState } from 'react'
import type { AuthState, User } from './lib/types'
import { getToken, setToken, clearToken, decodeToken } from './lib/auth'
import { fetchMe } from './lib/api'
import { LoginScreen } from './components/auth/LoginScreen'
import { ChatLayout } from './components/chat/ChatLayout'

export default function App() {
  const [auth, setAuth] = useState<AuthState | null>(null)

  // On mount: restore session instantly from token, then validate with server
  useEffect(() => {
    const token = getToken()
    if (!token) { setAuth({ status: 'guest' }); return }

    // Decode locally — shows the user instantly without waiting for server
    const claims = decodeToken(token)
    if (!claims) { clearToken(); setAuth({ status: 'guest' }); return }

    const user: User = { id: claims.sub, email: claims.email, name: claims.name }
    setAuth({ status: 'user', user, token })

    // Validate with server in background; only clear on actual 401
    fetchMe(token).catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : ''
      if (msg && !msg.toLowerCase().includes('fetch') && !msg.toLowerCase().includes('network')) {
        clearToken()
        setAuth({ status: 'guest' })
      }
      // Network error: keep the restored session — server might just be starting
    })
  }, [])

  const handleAuth = (user: User, token: string) => { setToken(token); setAuth({ status: 'user', user, token }) }
  const handleGuest = () => setAuth({ status: 'guest' })
  const handleLogout = () => { clearToken(); setAuth({ status: 'guest' }) }
  const handleRequestLogin = () => setAuth(null)

  if (auth === null) {
    return <LoginScreen onAuth={handleAuth} onGuest={handleGuest} />
  }

  if (auth.status === 'guest' || auth.status === 'user') {
    return (
      <ChatLayout
        auth={auth}
        onRequestLogin={handleRequestLogin}
        onLogout={handleLogout}
      />
    )
  }

  return null
}
