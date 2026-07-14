# SpeedQL Frontend

A chat-first SQL generation and optimization UI built with React 18, TypeScript, and Tailwind CSS.

## Features

- **Generate mode** — describe what you want in plain English, get SQL back
- **Optimize mode** — paste existing SQL, get an optimized version with explanation
- **Multi-dialect** — MySQL, PostgreSQL, SQLite, MSSQL
- **Conversation history** — persisted per-user, lazy-loaded on demand
- **Streaming responses** — token-by-token via SSE
- **Guest mode** — try it without signing up (session-scoped, rate-limited)
- **Auth** — JWT-based register / login
- **Dual theme** — dark (default) and light

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Styling | Tailwind CSS v3 + CSS custom properties |
| Testing | Vitest + React Testing Library |
| Backend | PHP (separate repo) |

## Getting Started

### Prerequisites

- Node.js 18+
- PHP 8.1+ with the SpeedQL backend running on `http://localhost:8000`

### Install & Run

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`.

### Backend

The backend lives in a separate repository. Start it with:

```bash
php -S localhost:8000 router.php
```

### Environment

Create a `.env.local` to point at a different backend:

```env
VITE_API_URL=http://localhost:8000
```

## Scripts

```bash
npm run dev      # start dev server
npm run build    # type-check + production build
npm run test     # run test suite (21 tests)
npm run preview  # serve the production build locally
```

## Project Structure

```
src/
├── components/
│   ├── auth/        # LoginScreen
│   ├── chat/        # ChatLayout, ChatHeader, ChatMessages, ChatInput
│   └── layout/      # Sidebar
├── lib/
│   ├── api.ts       # all fetch/SSE calls
│   ├── auth.ts      # token + guest-id helpers
│   ├── theme.ts     # useTheme hook
│   └── types.ts     # shared TypeScript types
├── __tests__/       # Vitest test suite
├── App.tsx
└── main.tsx
```

## License

MIT
