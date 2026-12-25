# Frontend — Table & Thyme UI

React 18 + TypeScript + Vite + Tailwind CSS application for customers, waiters, kitchen staff, and admins.

## Routes

- `/` — Workspace home & navigation hub
- `/login` — Sign in & customer registration (JWT)
- `/menu` — Customer menu, category filters, search, and slide-over cart drawer (`?table=N` supported)
- `/orders/mine` & `/orders/:id` — Order history and live 4-step tracking timeline
- `/pos` — Waiter point of sale with dining table grid and ticket builder
- `/kitchen` — High-contrast dark Kitchen Display System (KDS) kanban board
- `/admin` — Tabbed management console with KPI cards and revenue chart

## Development

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Default API target is `http://localhost:8081/api` (Docker Compose). Override with `VITE_API_URL` and `VITE_WS_URL` in `frontend/.env`.

## Checks

```powershell
npm run typecheck
npm run build
npm audit --audit-level=moderate
```

See [UI_GUIDE.md](UI_GUIDE.md) for design tokens and screenshot checklist.
