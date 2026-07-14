import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { Sidebar } from '../components/layout/Sidebar'
import type { AuthState, Conversation } from '../lib/types'

const guest: AuthState = { status: 'guest' }
const user: AuthState  = { status: 'user', user: { id: 1, name: 'Ika', email: 'ika@test.com' }, token: 'tok' }

const conv: Conversation = {
  id: 'c1', title: 'Find all users', dialect: 'mysql',
  messages: [], updatedAt: Date.now(),
}

describe('Sidebar', () => {
  it('shows Sign in button for guest', () => {
    render(
      <Sidebar open auth={guest} conversations={[]} activeId={null}
        onNewChat={vi.fn()} onSelect={vi.fn()} onDelete={vi.fn()}
        onRequestLogin={vi.fn()} onLogout={vi.fn()} onToggle={vi.fn()} />
    )
    expect(screen.getByText(/sign in/i)).toBeInTheDocument()
  })

  it('shows user name for authenticated user', () => {
    render(
      <Sidebar open auth={user} conversations={[]} activeId={null}
        onNewChat={vi.fn()} onSelect={vi.fn()} onDelete={vi.fn()}
        onRequestLogin={vi.fn()} onLogout={vi.fn()} onToggle={vi.fn()} />
    )
    expect(screen.getByText('Ika')).toBeInTheDocument()
  })

  it('renders conversation title', () => {
    render(
      <Sidebar open auth={user} conversations={[conv]} activeId={null}
        onNewChat={vi.fn()} onSelect={vi.fn()} onDelete={vi.fn()}
        onRequestLogin={vi.fn()} onLogout={vi.fn()} onToggle={vi.fn()} />
    )
    expect(screen.getByText('Find all users')).toBeInTheDocument()
  })

  it('calls onDelete when delete button clicked', () => {
    const onDelete = vi.fn()
    render(
      <Sidebar open auth={user} conversations={[conv]} activeId={null}
        onNewChat={vi.fn()} onSelect={vi.fn()} onDelete={onDelete}
        onRequestLogin={vi.fn()} onLogout={vi.fn()} onToggle={vi.fn()} />
    )
    fireEvent.click(screen.getByLabelText(/delete/i))
    expect(onDelete).toHaveBeenCalledWith('c1')
  })
})
