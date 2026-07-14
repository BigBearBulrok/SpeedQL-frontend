import { useState } from 'react'
import type { AuthState, Conversation } from '../../lib/types'

interface Props {
  open: boolean
  onToggle: () => void
  auth: AuthState
  conversations: Conversation[]
  activeId: string | null
  onNewChat: () => void
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onRequestLogin: () => void
  onLogout: () => void
}

export function Sidebar({
  open, onToggle, auth, conversations, activeId,
  onNewChat, onSelect, onDelete, onRequestLogin, onLogout,
}: Props) {
  const [query, setQuery] = useState('')
  const filtered = conversations.filter(c =>
    c.title.toLowerCase().includes(query.toLowerCase())
  )

  const initials = auth.status === 'user'
    ? auth.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'G'

  const content = (
    <div className="flex flex-col h-full" style={{ background: 'var(--bg-panel)' }}>

      {/* ── Brand row ──────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 pt-4 pb-3">
        <div className="flex items-center gap-2 px-1">
          <div
            className="h-7 w-7 rounded-lg flex items-center justify-center text-sm shrink-0"
            style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))' }}
          >
            ⚡
          </div>
          <span className="font-semibold text-sm tracking-tight" style={{ color: 'var(--text-base)' }}>
            SpeedQL
          </span>
        </div>
        <div className="flex items-center gap-0.5">
          {/* New chat */}
          <button
            onClick={onNewChat}
            aria-label="New query"
            title="New query"
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M10.5 1.5l3 3L5 13H2v-3L10.5 1.5z"
                stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </button>
          {/* Collapse */}
          <button
            onClick={onToggle}
            aria-label="Collapse sidebar"
            className="h-8 w-8 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path
                d="M5 2H2a1 1 0 00-1 1v9a1 1 0 001 1h3M5 2v11M9 5L6 7.5 9 10"
                stroke="currentColor" strokeWidth="1.4"
                strokeLinecap="round" strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Search ─────────────────────────────────────────── */}
      <div className="px-3 mb-2">
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl"
          style={{ background: 'var(--bg-input)' }}
        >
          <svg
            width="12" height="12" viewBox="0 0 12 12" fill="none"
            style={{ color: 'var(--text-muted)', flexShrink: 0 }}
          >
            <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M8.5 8.5L11 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search"
            className="flex-1 bg-transparent outline-none"
            style={{ color: 'var(--text-base)', fontSize: '0.75rem' }}
          />
        </div>
      </div>

      {/* ── History label ──────────────────────────────────── */}
      {conversations.length > 0 && (
        <div className="px-4 mt-2 mb-1">
          <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
            Recent
          </span>
        </div>
      )}

      {/* ── Conversation list ───────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {filtered.length === 0 ? (
          <p className="text-xs px-3 py-8 text-center" style={{ color: 'var(--text-muted)' }}>
            {conversations.length === 0
              ? auth.status === 'user'
                ? 'No conversations yet.'
                : 'Log in to save conversations.'
              : 'No matches.'}
          </p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {filtered.map(c => (
              <li key={c.id}>
                <div
                  className="group flex items-center gap-2 rounded-xl px-3 py-2.5 cursor-pointer transition-colors"
                  style={{ background: activeId === c.id ? 'var(--bg-input)' : 'transparent' }}
                  onClick={() => onSelect(c.id)}
                >
                  <span
                    className="flex-1 truncate"
                    style={{
                      fontSize: '0.75rem',
                      color: activeId === c.id ? 'var(--text-base)' : 'var(--text-muted)',
                    }}
                  >
                    {c.title}
                  </span>
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); onDelete(c.id) }}
                    aria-label={`Delete ${c.title}`}
                    className="opacity-0 group-hover:opacity-100 transition-opacity rounded-md p-0.5 shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                      <path d="M1.5 1.5l8 8M9.5 1.5l-8 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                    </svg>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Footer ─────────────────────────────────────────── */}
      <div className="p-3" style={{ borderTop: '1px solid var(--border)' }}>
        {auth.status === 'user' ? (
          <div className="flex items-center gap-2.5 px-1">
            <div
              className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
              style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))', color: '#fff' }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate" style={{ color: 'var(--text-base)' }}>
                {auth.user.name}
              </p>
              <p className="truncate" style={{ color: 'var(--text-muted)', fontSize: '0.65rem' }}>
                {auth.user.email}
              </p>
            </div>
            <button
              onClick={onLogout}
              title="Sign out"
              className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ color: 'var(--text-muted)' }}
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M5 2H2a1 1 0 00-1 1v7a1 1 0 001 1h3M9 9.5l3-3-3-3M12 6.5H5"
                  stroke="currentColor" strokeWidth="1.4"
                  strokeLinecap="round" strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        ) : (
          <button
            onClick={onRequestLogin}
            className="w-full py-2.5 rounded-xl text-xs font-semibold transition-opacity"
            style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))', color: '#fff' }}
          >
            Sign in to save history
          </button>
        )}
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={onToggle} aria-hidden />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64
          transition-transform duration-200
          md:static md:z-auto md:translate-x-0 md:flex md:shrink-0 md:flex-col
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ boxShadow: '1px 0 0 0 var(--border)' }}
        aria-hidden={!open}
      >
        {content}
      </aside>
    </>
  )
}
