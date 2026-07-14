import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LoginScreen } from '../components/auth/LoginScreen'

const mockOnAuth = vi.fn()
const mockOnGuest = vi.fn()

vi.mock('../lib/api', () => ({
  login: vi.fn().mockResolvedValue({ token: 'tok', user: { id: 1, name: 'A', email: 'a@b.com' } }),
  register: vi.fn().mockResolvedValue({ token: 'tok', user: { id: 1, name: 'A', email: 'a@b.com' } }),
}))

describe('LoginScreen', () => {
  it('renders email and password fields', () => {
    render(<LoginScreen onAuth={mockOnAuth} onGuest={mockOnGuest} />)
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/password/i)).toBeInTheDocument()
  })

  it('calls onGuest when continue as guest is clicked', () => {
    render(<LoginScreen onAuth={mockOnAuth} onGuest={mockOnGuest} />)
    fireEvent.click(screen.getByText(/continue as guest/i))
    expect(mockOnGuest).toHaveBeenCalled()
  })

  it('shows error when email is empty on submit', async () => {
    render(<LoginScreen onAuth={mockOnAuth} onGuest={mockOnGuest} />)
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))
    await waitFor(() => expect(screen.getByText(/email required/i)).toBeInTheDocument())
  })
})
