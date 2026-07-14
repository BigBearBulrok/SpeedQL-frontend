export type Role = 'user' | 'assistant'
export type Dialect = 'mysql' | 'postgresql' | 'sqlserver'
export type Mode = 'generate' | 'optimize'
export type Theme = 'dark' | 'light'

export interface Message {
  id: string
  role: Role
  content: string
  createdAt: number
}

export interface Conversation {
  id: string
  backendId?: number   // MySQL ID — set after first save, used for updates
  title: string
  dialect: Dialect
  messages: Message[]
  updatedAt: number
}

export interface User {
  id: number
  email: string
  name: string
}

export type AuthState =
  | { status: 'guest' }
  | { status: 'user'; user: User; token: string }

export interface ApiError {
  error: string
}
