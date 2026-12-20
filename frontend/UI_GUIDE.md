# Restaurant UI guide

## Start here

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

The Vite server uses port `5173`. Set `VITE_API_URL` and `VITE_WS_URL` in `.env` to point at the backend. The customer menu calls the public `GET /api/menu` endpoint through `src/api/menu.ts` and TanStack Query. Menu requests require the backend and its PostgreSQL database to be running.

## Project map

```text
src/
  app/                 Router and app level wiring
  api/                 Axios client and endpoint modules
  components/layout/   App shell and navigation
  components/ui/       Shared buttons, badges, cards, and future primitives
  design/              CSS design tokens
  features/
    auth/              Login and registration
    menu/              Customer menu and cart
    orders/            Tracking and order history
    pos/               Waiter point of sale
    kitchen/           Kitchen display
    admin/             Admin dashboard and management
    shared/            Feature screen helpers
  i18n/                English strings and Khmer stub
  lib/                 Formatting and reusable utilities
  types/               API DTO types
```

Each main route is connected so feature work can proceed independently. The customer menu reads live categories and available items from the backend. Order tracking, POS, kitchen, and admin routes currently show implementation placeholders. Authentication is also a visual form scaffold and does not submit credentials yet.

## Design tokens

Tokens live in `src/design/tokens.css` and are exposed to Tailwind through CSS variables. Brand orange is `#EA580C`, accent green is `#15803D`, and shared status colors are amber, blue, green, slate, and red for Pending, Preparing, Ready, Served, and Cancelled. Table status colors are green, orange, and purple for Available, Occupied, and Reserved.

The starter includes light and dark token values, visible focus outlines, reduced motion handling, and a Khmer-friendly font stack. Kitchen dark mode and persistent user theme selection can be added with the screen implementation.

## Shared components included

- `Button` for primary, secondary, and ghost actions
- `StatusBadge` for order status labels
- `Card` for bordered content surfaces
- `AppLayout` for the shared page shell

## Screenshots checklist

- [ ] Customer menu at 360px and 390px
- [ ] Order tracking with each order status
- [ ] POS at 1024px and 1366px
- [ ] Kitchen display at 1920px
- [ ] Admin overview and management tabs
- [ ] Light and dark theme readability
- [ ] Loading, empty, error, and reconnecting states
- [ ] Keyboard focus and reduced motion
