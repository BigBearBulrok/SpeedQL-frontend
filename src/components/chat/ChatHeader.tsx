import type { Dialect, Mode, Theme } from '../../lib/types'

const DIALECTS: { value: Dialect; label: string }[] = [
  { value: 'mysql',      label: 'MySQL'      },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlserver',  label: 'SQL Server' },
]

interface Props {
  mode: Mode
  dialect: Dialect
  theme: Theme
  sidebarOpen: boolean
  onModeChange: (mode: Mode) => void
  onDialectChange: (dialect: Dialect) => void
  onToggleTheme: () => void
  onToggleSidebar: () => void
}

export function ChatHeader({
  mode, dialect, theme, sidebarOpen,
  onModeChange, onDialectChange, onToggleTheme, onToggleSidebar,
}: Props) {
  return (
    <header
      className="flex items-center gap-2 px-4 py-2.5"
      style={{ borderBottom: '1px solid var(--border)' }}
    >
      {/* Sidebar open button */}
      {!sidebarOpen && (
        <button
          onClick={onToggleSidebar}
          aria-label="Open sidebar"
          className="h-8 w-8 rounded-lg flex items-center justify-center mr-1"
          style={{ color: 'var(--text-muted)' }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2"   y="4"    width="12" height="1.5" rx="0.75" fill="currentColor" />
            <rect x="2"   y="7.25" width="7"  height="1.5" rx="0.75" fill="currentColor" />
            <rect x="2"   y="10.5" width="12" height="1.5" rx="0.75" fill="currentColor" />
          </svg>
        </button>
      )}

      {/* Mode toggle pill */}
      <div
        className="flex gap-0.5 p-1 rounded-xl"
        style={{ background: 'var(--bg-input)' }}
      >
        {(['generate', 'optimize'] as Mode[]).map(m => (
          <button
            key={m}
            onClick={() => onModeChange(m)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize transition-all duration-150"
            style={{
              background: mode === m ? 'var(--bg-panel)' : 'transparent',
              color: mode === m ? 'var(--accent)' : 'var(--text-muted)',
              boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.35)' : 'none',
            }}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Dialect selector */}
      <select
        value={dialect}
        onChange={e => onDialectChange(e.target.value as Dialect)}
        aria-label="SQL dialect"
        className="px-3 py-1.5 rounded-lg text-xs outline-none transition-colors"
        style={{
          background: 'var(--bg-input)',
          border: 'none',
          color: 'var(--text-muted)',
          cursor: 'pointer',
        }}
      >
        {DIALECTS.map(d => (
          <option key={d.value} value={d.value}>{d.label}</option>
        ))}
      </select>

      <div className="flex-1" />

      {/* Theme toggle */}
      <button
        onClick={onToggleTheme}
        aria-label="Toggle theme"
        className="h-8 w-8 rounded-lg flex items-center justify-center text-base transition-colors"
        style={{ color: 'var(--text-muted)' }}
      >
        {theme === 'dark' ? '🌙' : '☀️'}
      </button>
    </header>
  )
}
