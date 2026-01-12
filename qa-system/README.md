# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Backend API integration (Axios)

This project includes a small API layer in `src/api/`:

- `src/api/http.js`: shared Axios instance (base URL, token injection, error normalization)
- `src/api/auth.js`: auth operations
- `src/api/admin.js`: admin CRUD for professors/students
- `src/api/questions.js`: questions operations (create/list/resolve)
- `src/api/messages.js`: chat message operations

To configure the backend URL, copy `ENV.example` to `.env.local` and edit:

- `VITE_API_BASE_URL`
- `VITE_API_TIMEOUT_MS`
- `VITE_API_WITH_CREDENTIALS`

## Realtime (WebSockets)

Realtime helpers live in `src/realtime/`:

- `src/realtime/wsClient.js`: reconnecting WebSocket client (JSON messages)
- `src/realtime/chat.js`: chat-specific helpers + event name constants

Config:

- `VITE_WS_URL` (optional; otherwise derived from `VITE_API_BASE_URL`)
- `VITE_WS_RECONNECT_INITIAL_MS`
- `VITE_WS_RECONNECT_MAX_MS`
