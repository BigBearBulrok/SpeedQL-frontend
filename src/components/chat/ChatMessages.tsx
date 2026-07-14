import { useEffect, useRef, useState } from 'react'
import type { Conversation, Mode } from '../../lib/types'

const SUGGESTIONS: Record<Mode, string[]> = {
  generate: [
    'Find all users who signed up last month',
    'Get the top 10 customers by total order value',
    'Count active sessions grouped by country',
    'List products with less than 5 items in stock',
  ],
  optimize: [
    'SELECT * FROM orders WHERE status = "pending"',
    'SELECT u.*, COUNT(o.id) FROM users u JOIN orders o ON u.id = o.user_id GROUP BY u.id',
  ],
}

interface Props {
  conversation: Conversation | null
  isStreaming: boolean
  mode: Mode
  onSuggestion: (text: string) => void
}

export function ChatMessages({ conversation, isStreaming, mode, onSuggestion }: Props) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [conversation?.messages.length, conversation?.messages.at(-1)?.content])

  /* ── Empty / welcome state ─────────────────────────────────────────── */
  if (!conversation || conversation.messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-6 py-20 flex flex-col items-center">

          {/* Logo mark */}
          <div
            className="h-14 w-14 rounded-2xl flex items-center justify-center mb-5 text-2xl"
            style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))' }}
          >
            ⚡
          </div>

          <h2 className="text-xl font-semibold mb-2 text-center" style={{ color: 'var(--text-base)' }}>
            {mode === 'generate' ? 'What query do you need?' : 'Paste SQL to optimize'}
          </h2>
          <p className="text-sm mb-10 text-center" style={{ color: 'var(--text-muted)' }}>
            {mode === 'generate'
              ? 'Describe it in plain English — I\'ll write the SQL.'
              : 'Paste any query and get instant performance improvements.'}
          </p>

          {/* Suggestion chips */}
          <div className="grid sm:grid-cols-2 gap-2 w-full">
            {SUGGESTIONS[mode].map((s, i) => (
              <button
                key={i}
                onClick={() => onSuggestion(s)}
                className="text-left px-4 py-3 rounded-xl text-sm transition-all duration-150"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-muted)',
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  /* ── Message list ──────────────────────────────────────────────────── */
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-7">

        {conversation.messages.map(m => (
          <MessageBubble key={m.id} role={m.role} content={m.content} />
        ))}

        {/* Typing indicator */}
        {isStreaming
          && conversation.messages.at(-1)?.role === 'assistant'
          && !conversation.messages.at(-1)?.content && (
          <div className="flex gap-4 items-start">
            <BotAvatar />
            <div className="flex gap-1.5 pt-2.5">
              {[0, 150, 300].map(d => (
                <span
                  key={d}
                  className="h-1.5 w-1.5 rounded-full animate-bounce"
                  style={{ background: 'var(--accent)', animationDelay: `${d}ms` }}
                />
              ))}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>
    </div>
  )
}

/* ── Sub-components ────────────────────────────────────────────────────── */

function BotAvatar() {
  return (
    <div
      className="h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-sm"
      style={{ background: 'linear-gradient(135deg, var(--accent-deep), var(--accent))' }}
    >
      ⚡
    </div>
  )
}

function MessageBubble({ role, content }: { role: string; content: string }) {
  const [copied, setCopied] = useState(false)
  const isUser = role === 'user'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* clipboard unavailable */ }
  }

  /* User message — right-aligned pill, no avatar */
  if (isUser) {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[78%] px-5 py-3 text-sm leading-relaxed"
          style={{
            background: 'var(--user-msg-bg)',
            color: 'var(--user-msg-fg)',
            borderRadius: '1.25rem 1.25rem 0.3rem 1.25rem',
          }}
        >
          {content}
        </div>
      </div>
    )
  }

  /* Assistant message — borderless, flowing text, avatar left */
  return (
    <div className="flex gap-4 items-start group">
      <BotAvatar />
      <div className="flex-1 min-w-0 pt-1">
        {content ? (
          <>
            <pre
              className="whitespace-pre-wrap font-sans text-sm leading-relaxed"
              style={{ color: 'var(--text-base)' }}
            >
              {content}
            </pre>
            <button
              onClick={handleCopy}
              className="mt-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ color: 'var(--text-muted)' }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </>
        ) : (
          <span style={{ color: 'var(--text-muted)' }}>…</span>
        )}
      </div>
    </div>
  )
}
