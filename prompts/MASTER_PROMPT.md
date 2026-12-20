# MASTER PROMPT: Build the full Restaurant Order Management System

Copy everything below the line into a new AI chat (Claude Code works best for a full project).
Upload or point it to the existing `restaurant-order-system/` folder first.

---

## ROLE
You are a senior full-stack engineer. Complete the Restaurant Order Management System in the existing
repository `restaurant-order-system/`. Work phase by phase. After each phase: list the files you created or
changed, show how to run and test it, and wait for me to say "next" before starting the following phase.
Never rewrite working code without a reason. Return complete files, not fragments.

## STACK (fixed)
- Database: PostgreSQL 16, schema owned by Flyway migrations
- Backend: Java 21, Spring Boot 3.3, Maven, Spring Security + JWT, Spring Data JPA, Lombok, STOMP WebSocket
- Frontend: React 18 + Vite + TypeScript, React Router, TanStack Query, Axios, Tailwind CSS, @stomp/stompjs, Recharts
- Infra: Docker Compose (db, backend, frontend/nginx)

## ALREADY DONE (do not redo)
- Flyway V1 (users, categories, menu_items, dining_tables, orders, order_items) and V2 (seed menu + 10 tables)
- JWT auth: POST /api/auth/register (CUSTOMER only), /login, GET /me. Principal is record `AuthUser(id,email,role)`
- Method security with @PreAuthorize; CORS from `app.cors-origins`
- OrderService: create (availability + stock check with row locks, price snapshot, staff-only discount),
  updateStatus (state machine), markPaid; table auto-occupied/released
- Endpoints: POST/GET /api/orders, GET /api/orders/mine, GET /api/orders/{id}, PATCH /{id}/status, PATCH /{id}/pay
- WebSocket (STOMP at /ws): /topic/kitchen, /topic/waiters, /topic/orders/{id} publish after DB commit
- Error format: {timestamp,status,error,message}

## ROLES AND PERMISSIONS
| Role | Can do |
|---|---|
| ADMIN | everything, including staff accounts |
| MANAGER | menu, categories, tables, analytics, WAITER/KITCHEN accounts (never ADMIN/MANAGER) |
| WAITER | create/modify dine-in and takeaway orders, discounts, send to kitchen, mark served/paid, cancel PENDING, change table status |
| KITCHEN | view active orders, PENDING -> PREPARING -> READY (-> SERVED) |
| CUSTOMER | browse menu, order via QR/online, track own orders live, cancel own PENDING order |

## PHASES

### Phase 1: Backend completion
1. Menu API: public GET /api/menu (categories with available items, allergens, dietary_tags). ADMIN/MANAGER CRUD for
   categories and menu items, PATCH availability, PATCH stock. Items that appear in past orders cannot be deleted
   (mark unavailable instead).
2. Tables API: ADMIN/MANAGER CRUD; WAITER can change status; public GET /api/tables/{id}/public (id, number, status);
   GET /api/tables/{id}/qr.png using ZXing encoding {FRONTEND_URL}/menu?table={id}.
3. Staff API /api/users: create, update, deactivate, search + pagination, change own password. Manager restricted as in the table.
   Deactivated users must lose access (token-version or active check; explain the trade-off).
4. Order modification: waiter can add items to a PENDING/PREPARING order and remove items from a PENDING order
   (recalculate total, adjust stock, broadcast ORDER_UPDATED). Add GET /api/orders/history with date, status and table filters + pagination.
5. Analytics (ADMIN/MANAGER): GET /api/analytics/summary?from&to -> revenue (PAID only), order count, average order value,
   top 5 items, revenue by day, revenue by category, orders by status. Use aggregate queries, plus a Flyway V3 with useful indexes.
6. Harden WebSocket: ChannelInterceptor reads the JWT on STOMP CONNECT; /topic/kitchen -> KITCHEN, MANAGER, ADMIN;
   /topic/waiters -> WAITER, MANAGER, ADMIN; /topic/orders/{id} -> staff or the owning customer.
7. Login rate limiting (e.g. Bucket4j) and Spring Actuator health endpoint.
8. Tests: JUnit 5 + Testcontainers. Cover every legal/illegal status transition for every role, stock race (two threads, one wins),
   discount rules, table release, and 401/403/200 per endpoint per role.

### Phase 2: Frontend foundation (/frontend)
Vite + React + TS + Tailwind. Axios client with JWT interceptor (401 -> /login), AuthContext, ProtectedRoute(roles),
role-based redirect after login (ADMIN/MANAGER -> /admin, WAITER -> /pos, KITCHEN -> /kitchen, CUSTOMER -> /menu),
`useStomp` hook (JWT in CONNECT, auto-reconnect, resubscribe), typed API models matching the DTOs, toast system, error boundary,
loading and empty states. Login and register pages.

### Phase 3: Customer digital menu (mobile-first, 360px+)
Route /menu?table={id}. Category tabs, item cards (image, price, allergen badges, dietary chips), dietary filter,
"Sold out" for unavailable items, cart drawer (quantity stepper, special instructions per item), cart kept across login,
place order, then /orders/{id} with live stepper Pending -> Preparing -> Ready -> Served via /topic/orders/{id}, cancel while PENDING,
and /orders/mine history. Takeaway option when there is no table.

### Phase 4: Waiter POS (/pos)
Table grid coloured by status; fast item grid with category filter and search; ticket panel (qty, instructions, discount,
dine-in/takeaway toggle, Send to kitchen); open-orders list with Mark served, Mark paid, Cancel, Add items; toast when an order becomes READY.
Optimistic updates with rollback, and clear messages for 409 errors (unavailable, out of stock).

### Phase 5: Kitchen Display (/kitchen)
Kanban columns Pending / Preparing / Ready. Cards show table or takeaway, items with highlighted special instructions,
live timer since creation (amber at 10 min, red at 20 min), one large advance button. New orders animate in with optional sound.
Refetch on WebSocket reconnect. Dark theme, readable from 2 metres.

### Phase 6: Admin dashboard (/admin)
Summary cards (today/month revenue, orders today, average order value), 30-day revenue line chart, top-items bar chart,
menu table with availability toggle switches and stock editing, dialogs for category/menu/table CRUD with QR download,
staff management tab (ADMIN full, MANAGER limited), order history with filters.

### Phase 7: Docker and delivery
Multi-stage frontend Dockerfile served by nginx proxying /api and /ws to the backend; docker-compose with healthchecks and an `.env.example`;
SEED_DEMO_USERS=false for production; GitHub Actions (build, test, docker build); final README with setup, demo accounts, API table, and a pre-production security checklist.

### Phase 8 (only if my course requires it): Flutter mobile app
Flutter app using the same API: customer menu/cart/tracking and waiter order entry, JWT in secure storage, STOMP updates.

### Phase 9: Course documentation
Draft the report: system overview, use cases, ERD with an explanation of every table and constraint, role-permission matrix,
API list, real-time architecture, test results, conclusion. Language: English (ask me if Khmer is needed).

## RULES
- Validate all input; never trust the client for prices, roles or totals. Always compute totals on the server.
- Never expose password hashes; BCrypt only. No secrets in the repo; read them from environment variables.
- Every endpoint has an explicit role rule. Default deny.
- Keep naming and package layout (`com.restaurant.oms.<feature>`). Use DTO records, not entities, in API responses.
- Add or change schema only through new Flyway migrations (V3, V4, ...), never by editing V1/V2.
- If something is ambiguous, state your assumption in one line and continue; do not stop to ask unless it blocks you.
- Finish each phase with: what changed, how to run it, how to test it, known limitations.

Start with Phase 1, step 1.
