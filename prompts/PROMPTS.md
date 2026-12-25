# Follow-up prompts

Paste the CONTEXT block at the top of every new AI chat, then add one prompt.
Upload or paste the files the prompt mentions so the AI matches the existing code.

## CONTEXT (paste first)
I am building a Restaurant Order Management System.
Stack: PostgreSQL 16, Spring Boot 3.3 (Java 21, Maven, Spring Security + JWT, Spring Data JPA, Flyway, Lombok,
STOMP WebSocket), React 18 + Vite + TypeScript frontend, Docker Compose.
Roles: ADMIN, MANAGER, WAITER, KITCHEN, CUSTOMER. Base package: com.restaurant.oms.
Already built: Flyway V1/V2 (users, categories, menu_items, dining_tables, orders, order_items), JWT auth
(/api/auth/login, /register, /me), method security with @PreAuthorize, AuthUser principal record,
OrderService (create, updateStatus with state machine, markPaid), WebSocket topics /topic/kitchen,
/topic/waiters, /topic/orders/{id}. API errors are JSON {timestamp,status,error,message}.
Keep the same code style, package layout and naming. Return complete files, not fragments.

---

## 1. Menu & category management API (backend)
Add MenuController and CategoryController. Public: GET /api/menu (categories with their available items,
including allergens and dietary_tags). ADMIN/MANAGER only: full CRUD for categories and menu items,
PATCH /api/menu-items/{id}/availability {available}, PATCH stock. Use DTO records with validation, soft
rules (cannot delete a menu item that appears in order_items; set unavailable instead). Add a Flyway V3 if schema changes are needed.

## 2. Table management + QR codes (backend)
ADMIN/MANAGER CRUD for dining tables; WAITER can change status AVAILABLE/OCCUPIED/RESERVED.
Add a public GET /api/tables/{id}/public returning only id, tableNumber and status (for the QR landing page).
Generate a QR code PNG per table (ZXing) encoding {FRONTEND_URL}/menu?table={id}, served at GET /api/tables/{id}/qr.png (ADMIN/MANAGER).

## 3. Staff account management (backend)
ADMIN: create/update/deactivate users of any role. MANAGER: may manage WAITER and KITCHEN only, never ADMIN/MANAGER.
Endpoints under /api/users with pagination and search by name/email. Passwords BCrypt, never returned.
Add change-password for the logged-in user. Deactivated users must be rejected at login.
Because JWTs are not checked against the DB, add a token-version or active-check strategy and explain the trade-off.

## 4. Revenue analytics (backend)
ADMIN/MANAGER only. GET /api/analytics/summary?from&to returning total revenue (PAID orders), order count,
average order value, top 5 items, revenue by day, revenue by category, orders by status.
Use native or JPQL aggregate queries (no loading entities into memory), index suggestions in a Flyway migration, and an integration test.

## 5. WebSocket security hardening (backend)
Add a ChannelInterceptor that reads the JWT from the STOMP CONNECT header, authenticates the session, and enforces:
/topic/kitchen -> KITCHEN, MANAGER, ADMIN; /topic/waiters -> WAITER, MANAGER, ADMIN;
/topic/orders/{id} -> staff or the customer who owns that order. Reject all other SUBSCRIBE frames.
Remove the permitAll on /ws handshake if possible, or explain why it must stay.

## 6. Tests (backend)
Write JUnit 5 + Testcontainers (PostgreSQL) tests: OrderService.create (availability, stock, discount rules,
takeaway vs dine-in), every legal and illegal status transition for every role, table release on pay/serve,
concurrent orders for the last stock unit (two threads, only one wins), and MockMvc tests proving each endpoint returns 401/403/200 correctly per role.

## 7. React project setup
Create a Vite + React + TypeScript app in /frontend with: React Router, TanStack Query, axios client with
JWT interceptor (401 -> redirect to /login), an AuthContext storing user+token, a ProtectedRoute that checks role,
a role-based home redirect (ADMIN/MANAGER -> /admin, WAITER -> /pos, KITCHEN -> /kitchen, CUSTOMER -> /menu),
a STOMP hook (@stomp/stompjs) that connects with the JWT, auto-reconnects and exposes subscribe(topic, cb),
Tailwind CSS, and a Dockerfile (nginx) added to docker-compose. Include the .env example and typed API models matching the backend DTOs.

## 8. Customer digital menu & cart (mobile-first)
Route /menu?table={id}. Category tabs, item cards with image, price, allergen badges and dietary tag chips,
filter by dietary tag, hide unavailable items (grey "Sold out"), cart drawer with quantity steppers and per-item special instructions,
place order (guest must log in or register first, keep the cart across login), then redirect to /orders/{id}
showing a live progress stepper (Pending, Preparing, Ready, Served) that updates via /topic/orders/{id}. Large tap targets, works at 360px width.

## 9. Waiter POS terminal
Route /pos for WAITER. Left: table grid coloured by status. Centre: fast menu grid with category filter and search.
Right: current ticket with quantities, special instructions, discount input, takeaway/dine-in switch, "Send to kitchen".
Show a toast when the kitchen marks an order READY (via /topic/waiters), a list of the waiter's open orders with a Mark served and Mark paid button,
and cancel for PENDING orders. Optimistic UI with rollback on API error and clear messages for 409 responses (item unavailable, out of stock).

## 10. Kitchen Display System
Route /kitchen for KITCHEN. Kanban columns Pending, Preparing, Ready. Each card shows table/takeaway badge, items with quantities and
special instructions highlighted, and a live timer since createdAt that turns amber after 10 min and red after 20 min.
One big button per card to advance status. New orders slide in with a sound (user must enable sound once), handled by /topic/kitchen.
On reconnect, refetch GET /api/orders to resync. Dark theme, readable from 2 metres.

## 11. Admin dashboard
Route /admin for ADMIN and MANAGER. Summary cards (today revenue, month revenue, orders today, average order value),
revenue line chart (Recharts) for the last 30 days, top-items bar chart, menu table with availability toggle switches and stock editing,
category and table management dialogs, staff management tab (ADMIN only). Use the analytics and CRUD endpoints from earlier prompts.

## 12. Docker, CI and production hardening
Finalise docker-compose with healthchecks, a multi-stage frontend build served by nginx proxying /api and /ws to the backend,
env-file based secrets, SEED_DEMO_USERS=false for production, Spring Actuator health, a GitHub Actions workflow (build, test, docker build),
login rate limiting, and a checklist of security items I must fix before going live.

## 13. Project report / presentation helper
Using the final code, write the report chapters: system overview, use-case diagram description, ERD with explanations of each table and constraint,
API list, role-permission matrix, real-time architecture, testing results and conclusion. (Add: "write Chapter 1 in Khmer" if required.)
