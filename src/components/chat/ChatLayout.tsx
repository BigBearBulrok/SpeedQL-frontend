import { useEffect, useMemo, useRef, useState } from 'react'
import type { AuthState, Conversation, Dialect, Message, Mode } from '../../lib/types'
import { getGuestId } from '../../lib/auth'
import { streamQuery, storeHistory, updateHistory, fetchHistory, fetchConversation, deleteHistory } from '../../lib/api'
import { Sidebar } from '../layout/Sidebar'
import { ChatHeader } from './ChatHeader'
import { ChatMessages } from './ChatMessages'
import { ChatInput } from './ChatInput'
import { useTheme } from '../../lib/theme'

function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

interface Props {
  auth: AuthState
  onRequestLogin: () => void
  onLogout: () => void
}

export function ChatLayout({ auth, onRequestLogin, onLogout }: Props) {
  const { theme, toggleTheme } = useTheme()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mode, setMode] = useState<Mode>('generate')
  const [dialect, setDialect] = useState<Dialect>('mysql')
  const [isStreaming, setIsStreaming] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [limitBanner, setLimitBanner] = useState(false)

  // Mirror conversations into a ref so onDone can read current state
  // without being called inside a setConversations updater (which React 18
  // StrictMode deliberately calls twice, causing duplicate DB inserts).
  const convsRef = useRef(conversations)
  useEffect(() => { convsRef.current = conversations }, [conversations])

  // Load history on sign-in
  useEffect(() => {
    if (auth.status !== 'user') { setConversations([]); setActiveId(null); return }
    fetchHistory(auth.token).then(items => {
      setConversations(items.map(i => ({
        id: String(i.id), title: i.title, dialect: i.dialect,
        messages: [], updatedAt: new Date(i.updated_at).getTime(),
      })))
    }).catch(() => {})
    setActiveId(null)
  }, [auth])

  const activeConversation = useMemo(
    () => conversations.find(c => c.id === activeId) ?? null,
    [conversations, activeId]
  )

  const handleNewChat = () => { setActiveId(null); setLimitBanner(false) }

  const handleSelect = (id: string) => {
    setActiveId(id)
    // Lazy-load messages for history stubs (messages: [])
    if (auth.status !== 'user') return
    const conv = conversations.find(c => c.id === id)
    if (!conv || conv.messages.length > 0) return
    fetchConversation(id, auth.token).then(data => {
      setConversations(prev => prev.map(c =>
        c.id === id
          ? {
              ...c,
              messages: data.messages.map((m, idx) => ({
                id: `hist-${idx}`,
                role: m.role as 'user' | 'assistant',
                content: m.content,
                createdAt: 0,
              })),
            }
          : c
      ))
    }).catch(err => console.error('[history] fetch conversation failed:', err))
  }

  const handleDelete = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id))
    if (activeId === id) setActiveId(null)
    if (auth.status === 'user') {
      deleteHistory(Number(id), auth.token).catch(() => {})
    }
  }

  const handleSend = (prompt: string) => {
    if (isStreaming) return

    const userMsg: Message = { id: uid(), role: 'user', content: prompt, createdAt: Date.now() }
    const assistantMsg: Message = { id: uid(), role: 'assistant', content: '', createdAt: Date.now() }
    const assistantId = assistantMsg.id

    let convId = activeId
    if (!convId) {
      convId = uid()
      const newConv: Conversation = {
        id: convId, title: prompt.slice(0, 50) + (prompt.length > 50 ? '…' : ''),
        dialect, messages: [userMsg, assistantMsg], updatedAt: Date.now(),
      }
      setConversations(prev => [newConv, ...prev])
      setActiveId(convId)
    } else {
      setConversations(prev => prev.map(c =>
        c.id === convId
          ? { ...c, messages: [...c.messages, userMsg, assistantMsg], updatedAt: Date.now() }
          : c
      ))
    }

    const finalConvId = convId
    setIsStreaming(true)

    const authParam = auth.status === 'user'
      ? { type: 'jwt' as const, token: auth.token }
      : { type: 'guest' as const, guestId: getGuestId() }

    // Collect prior completed messages as context (before the new turn)
    const priorMessages = (activeConversation?.messages ?? [])
      .filter(m => m.content !== '')
      .map(m => ({ role: m.role, content: m.content }))

    const payload = mode === 'optimize'
      ? { sql: prompt, dialect, messages: priorMessages }
      : { prompt, dialect, messages: priorMessages }

    streamQuery(
      mode,
      payload,
      authParam,
      (chunk) => {
        setConversations(prev => prev.map(c =>
          c.id === finalConvId
            ? { ...c, messages: c.messages.map(m => m.id === assistantId ? { ...m, content: m.content + chunk } : m) }
            : c
        ))
      },
      () => {
        // ── onDone ────────────────────────────────────────────────────────────
        // IMPORTANT: read state from convsRef, NOT from inside a setConversations
        // updater. React 18 StrictMode runs updaters twice in dev — any API call
        // placed inside an updater would fire twice, creating duplicate DB rows.
        setIsStreaming(false)
        if (auth.status !== 'user') return

        const conv = convsRef.current.find(c => c.id === finalConvId)
        if (!conv) return

        const msgs = conv.messages
          .filter(m => m.content !== '')
          .map(m => ({ role: m.role, content: m.content }))

        // Pure-integer ID → already persisted, just update the messages
        if (/^\d+$/.test(finalConvId)) {
          updateHistory(finalConvId, auth.token, msgs)
            .catch(err => console.error('[history] update failed:', err))
        } else {
          // First save for this conversation → INSERT, then swap local UID → backend ID
          storeHistory(auth.token, conv.title, conv.dialect, msgs)
            .then(({ id }) => {
              const backendId = String(id)
              setConversations(cs =>
                cs.map(c => c.id === finalConvId ? { ...c, id: backendId } : c)
              )
              setActiveId(backendId)
            })
            .catch(err => console.error('[history] store failed:', err))
        }
      },
      (error) => {
        setIsStreaming(false)
        if (error === 'limit_reached') {
          setLimitBanner(true)
          setConversations(prev => prev.map(c =>
            c.id === finalConvId
              ? { ...c, messages: c.messages.filter(m => m.id !== assistantId) }
              : c
          ))
        } else {
          const errorMsg = error === 'Network error' || error === 'Failed to fetch'
            ? '⚠️ Could not reach the server. Make sure the backend is running at http://localhost:8000.'
            : `⚠️ ${error}`
          setConversations(prev => prev.map(c =>
            c.id === finalConvId
              ? { ...c, messages: c.messages.map(m => m.id === assistantId ? { ...m, content: errorMsg } : m) }
              : c
          ))
        }
      }
    )
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden" style={{ background: 'var(--bg-page)' }}>
      <Sidebar
        open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)}
        auth={auth} conversations={conversations} activeId={activeId}
        onNewChat={handleNewChat} onSelect={handleSelect} onDelete={handleDelete}
        onRequestLogin={onRequestLogin} onLogout={onLogout}
      />
      <main className="flex-1 flex flex-col min-w-0 h-full">
        <ChatHeader
          mode={mode} dialect={dialect} theme={theme}
          sidebarOpen={sidebarOpen}
          onModeChange={setMode} onDialectChange={setDialect}
          onToggleTheme={toggleTheme}
          onToggleSidebar={() => setSidebarOpen(o => !o)}
        />
        {limitBanner && (
          <div className="px-4 py-2 text-sm text-center" style={{ background: '#7c3aed22', color: 'var(--accent)' }}>
            Session limit reached. Refresh to start over, or{' '}
            <button onClick={onRequestLogin} className="underline font-medium">sign in</button> to keep going.
          </div>
        )}
        <ChatMessages
          conversation={activeConversation} isStreaming={isStreaming}
          mode={mode} onSuggestion={handleSend}
        />
        <ChatInput onSend={handleSend} isStreaming={isStreaming} mode={mode} />
      </main>
    </div>
  )
}
