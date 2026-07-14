import { useState } from 'react'
import type { Mode } from '../../lib/types'

interface Props {
  onSend: (value: string) => void
  isStreaming: boolean
  mode: Mode
}

export function ChatInput({ onSend, isStreaming, mode }: Props) {
  const [value, setValue] = useState('')

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || isStreaming) return
    onSend(trimmed)
    setValue('')
  }

  const canSend = !!value.trim() && !isStreaming

  const placeholder = mode === 'optimize'
    ? 'Paste your SQL query to optimize…'
    : 'Ask in plain English or paste SQL…'

  return (
    <div className="px-4 pb-5 pt-1">
      <div className="relative max-w-3xl mx-auto">

        {/* Floating input container */}
        <div
          className="relative flex items-end rounded-2xl"
          style={{
            background: 'var(--bg-input)',
            border: '1px solid var(--border-mid)',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <textarea
            value={value}
            onChange={e => setValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
            }}
            placeholder={placeholder}
            rows={1}
            className="flex-1 bg-transparent resize-none outline-none text-sm px-5 py-4"
            style={{
              color: 'var(--text-base)',
              minHeight: '58px',
              maxHeight: '200px',
              paddingRight: '52px',
            }}
          />

          {/* Send button — lives inside the input */}
          <button
            onClick={handleSend}
            disabled={isStreaming || !value.trim()}
            aria-label="Send"
            className="absolute bottom-3 right-3 h-9 w-9 rounded-xl flex items-center justify-center transition-all duration-150"
            style={{
              background: canSend ? 'var(--accent)' : 'var(--border-mid)',
              color: canSend ? '#fff' : 'var(--text-muted)',
            }}
          >
            {isStreaming ? (
              <span
                className="h-2 w-2 rounded-full animate-pulse"
                style={{ background: 'var(--accent)' }}
              />
            ) : (
              /* Up-arrow icon */
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                <path
                  d="M7.5 12V3M3 7l4.5-4.5L12 7"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>

        <p className="text-center mt-2 text-xs" style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
