import { useState } from 'react'
import type { User } from '../../lib/types'
import { login, register } from '../../lib/api'
import { setToken } from '../../lib/auth'

interface Props {
  onAuth: (user: User, token: string) => void
  onGuest: () => void
}

export function LoginScreen({ onAuth, onGuest }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) { setError('Email required'); return }
    if (!password)     { setError('Password required'); return }
    setLoading(true)
    try {
      const result = mode === 'login'
        ? await login(email.trim(), password)
        : await register(email.trim(), name.trim(), password)
      setToken(result.token)
      onAuth(result.user, result.token)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--bg-page)' }}
    >
      <div className="w-full max-w-sm">

        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="h-12 w-12 rounded-2xl flex items-center justify-center text-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))' }}
          >
            ⚡
          </div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-base)' }}>
            SpeedQL
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            AI-powered SQL, instantly
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid var(--border-mid)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          {/* Tab switcher */}
          <div
            className="flex gap-0.5 p-1 rounded-xl mb-5"
            style={{ background: 'var(--bg-input)' }}
          >
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => { setMode(m); setError('') }}
                aria-label={m === 'login' ? 'Login tab' : 'Register tab'}
                className="flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-150"
                style={{
                  background: mode === m ? 'var(--bg-panel)' : 'transparent',
                  color: mode === m ? 'var(--accent)' : 'var(--text-muted)',
                  boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            {mode === 'register' && (
              <input
                type="text"
                placeholder="Name (optional)"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-base)',
                }}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                color: 'var(--text-base)',
              }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl text-sm outline-none"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border)',
                color: 'var(--text-base)',
              }}
            />

            {error && (
              <p className="text-xs px-1" style={{ color: '#f87171' }}>{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-sm font-semibold transition-opacity mt-1"
              style={{
                background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))',
                color: '#fff',
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>

        {/* Guest option */}
        <div className="mt-5 text-center">
          <button
            onClick={onGuest}
            className="text-sm transition-opacity hover:opacity-80"
            style={{ color: 'var(--text-muted)' }}
          >
            Continue as guest
          </button>
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>
            Guest sessions are limited to 10 messages
          </p>
        </div>
      </div>
    </div>
  )
}
