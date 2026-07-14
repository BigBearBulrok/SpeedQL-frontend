import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ChatInput } from '../components/chat/ChatInput'

describe('ChatInput', () => {
  it('calls onSend with trimmed value and clears input', () => {
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} isStreaming={false} mode="generate" />)
    const input = screen.getByPlaceholderText(/english/i)
    fireEvent.change(input, { target: { value: '  find all users  ' } })
    fireEvent.click(screen.getByRole('button', { name: /send/i }))
    expect(onSend).toHaveBeenCalledWith('find all users')
    expect((input as HTMLTextAreaElement).value).toBe('')
  })

  it('does not call onSend when empty', () => {
    const onSend = vi.fn()
    render(<ChatInput onSend={onSend} isStreaming={false} mode="generate" />)
    fireEvent.click(screen.getByRole('button', { name: /send/i }))
    expect(onSend).not.toHaveBeenCalled()
  })

  it('disables send button while streaming', () => {
    render(<ChatInput onSend={vi.fn()} isStreaming={true} mode="generate" />)
    expect(screen.getByRole('button', { name: /send/i })).toBeDisabled()
  })
})
