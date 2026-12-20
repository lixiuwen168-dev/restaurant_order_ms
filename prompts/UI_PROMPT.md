# UI / UX PROMPT: Restaurant Order Management System (React)

Paste everything below the line into your AI chat (Claude Code, v0, Lovable, Bolt, Cursor, etc.).
If the AI cannot call the backend yet, tell it to use a typed mock API layer with the same DTOs, then swap in the real one.

---

## ROLE
You are a senior product designer and React engineer. Design and build the complete UI for a Restaurant Order Management
System. Stack: React 18 + Vite + TypeScript + Tailwind CSS + shadcn/ui (or Radix) + lucide-react icons + Recharts +
TanStack Query + React Router + @stomp/stompjs. Produce polished, production-looking screens, not wireframes.

## DESIGN SYSTEM
- **Feel:** warm, clean, fast. Restaurant context: appetising but efficient. No clutter, no decorative noise.
- **Colors (CSS variables, light + dark):** primary warm orange `#EA580C`, accent deep green `#15803D`, neutral slate greys.
  Status colors used everywhere the same way: Pending = amber, Preparing = blue, Ready = green, Served = grey, Cancelled = red.
  Table status: Available = green, Occupied = orange, Reserved = purple.
- **Type:** Inter (or system UI). Scale 12/14/16/20/24/32. Numbers (prices, timers) use tabular figures.
- **Shape and space:** 8px grid, 12px radius on cards, soft shadows, 1px borders. Minimum tap target 44px (POS and customer: 56px).
- **Components to build once and reuse:** Button, IconButton, Badge (StatusBadge), Card, Dialog, Drawer, Tabs, Toggle switch,
  Stepper (quantity), Input/Select/Textarea, Toast, Skeleton, EmptyState, ErrorState, ConfirmDialog, DataTable (sortable, paginated), Timer.
- **Accessibility:** WCAG AA contrast, visible focus rings, keyboard navigable, aria-labels on icon buttons, never rely on colour alone
  (status badges also show text/icon), respect `prefers-reduced-motion`.
- **States:** every screen has loading (skeletons), empty, error (with retry) and offline/reconnecting states.
- **Money:** one `formatCurrency()` helper (USD, 2 decimals). Dates relative ("4 min ago") with exact time on hover.
- **Realtime indicator:** small dot in the header: green = connected, amber = reconnecting, red = offline.

## SCREENS

### 1. Auth (all roles)
Split layout: left food-themed brand panel (hidden on mobile), right login card. Email + password, show/hide password,
inline validation, error banner for 401. Register tab for customers. Demo-account quick-fill chips in dev mode only.

### 2. Customer menu `/menu?table=ID` (mobile-first, design at 390px, scale up)
- Sticky header: restaurant name, "Table 5" pill (or "Takeaway"), cart button with item-count badge.
- Horizontal scrollable category chips that highlight on scroll (scroll-spy).
- Search + dietary filter chips (Vegetarian, Vegan, Gluten-free, etc.).
- Item card: image (fallback illustration), name, 2-line description, price, allergen icons row, dietary chips, large "Add" button that
  becomes a quantity stepper. Unavailable items greyed with "Sold out" and no Add button.
- Item detail bottom sheet: bigger image, full description, allergen list with labels, special-instructions textarea, qty, "Add to cart – $X".
- Floating cart bar at the bottom ("View cart · 3 items · $14.50") that opens a cart drawer: editable lines, instructions, subtotal,
  order notes, "Place order".
- After placing: confirmation screen with order number, then live tracking page.

### 3. Order tracking `/orders/:id`
Vertical stepper (Received, Preparing, Ready, Served) with the current step pulsing, timestamps, item list, totals,
"Cancel order" only while Pending (confirm dialog). A toast and subtle animation when status changes. Reconnect banner when offline.
Also `/orders/mine`: list of past orders with status badges.

### 4. Waiter POS `/pos` (tablet landscape 1024-1366px, touch first)
Three columns:
- **Left (tables):** grid of table tiles (number, seats, status colour, open-order total). Tap selects. "Takeaway" tile at top.
- **Centre (menu):** search, category tabs, dense grid of large item tiles (name, price). Tap adds 1; long-press or "+" opens modifiers
  (qty, instructions). Sold-out tiles disabled with badge.
- **Right (ticket):** table/takeaway header, line items with steppers and note icon, discount input (amount), subtotal / discount / total,
  big primary "Send to kitchen" button, secondary "Clear".
- Below/tab: **Open orders** list with status badges and actions: Add items, Mark served (when Ready), Mark paid, Cancel (Pending only).
- Toast + sound when an order becomes READY ("Table 4 is ready").
- Keyboard shortcuts on desktop: `/` focus search, `Enter` send.

### 5. Kitchen Display `/kitchen` (large screen, dark theme only, readable from 2 m)
- Three Kanban columns: Pending, Preparing, Ready, each with a count badge.
- Order card: big order number, TABLE 5 or TAKEAWAY pill, elapsed timer (green < 10 min, amber 10-20, red > 20 and pulsing),
  items listed as "2 x Beef Lok Lak" in 20px+ type, special instructions in a highlighted yellow box with an icon.
- One full-width action button per card (Start, Mark ready, Served) in the next status colour.
- New order: card slides in, brief highlight, optional chime (sound toggle in header, off until clicked once).
- Header: clock, connection dot, sound toggle, filter All / Dine-in / Takeaway.
- Must stay smooth with 30+ cards.

### 6. Admin dashboard `/admin` (desktop-first, responsive down to tablet)
- Left sidebar nav (collapsible): Overview, Orders, Menu, Categories, Tables, Staff (hidden for Manager), Settings. Top bar with user menu and theme toggle.
- **Overview:** date-range picker; 4 stat cards (Revenue, Orders, Avg order value, Active tables) each with delta vs previous period;
  revenue line chart; top-5 items horizontal bar chart; orders-by-status donut; revenue-by-category chart; recent orders table.
- **Menu:** DataTable with image thumb, name, category, price, stock, **availability toggle switch (instant, optimistic)**, edit/delete.
  Add/Edit dialog with image URL preview, category select, price, allergen multi-select, dietary tag multi-select, stock (blank = unlimited).
- **Categories:** drag-to-reorder list with inline rename.
- **Tables:** card grid with status, capacity, QR preview and "Download QR / Print" button.
- **Staff:** table with role badge, active switch, create/edit dialog, reset password. Manager sees only waiter/kitchen roles.
- **Orders:** filterable history (date, status, table, payment) with a detail side panel.

## NAVIGATION AND LAYOUT RULES
- Role-based routing: ADMIN/MANAGER -> /admin, WAITER -> /pos, KITCHEN -> /kitchen, CUSTOMER -> /menu. Users never see links to pages they cannot open.
- Show a 403 page for forbidden routes and a 404 page for unknown ones.
- Persistent theme choice (light/dark/system), except Kitchen which is always dark.
- Language-ready: all UI text goes through an i18n layer (react-i18next) with `en` now and a `km` (Khmer) file stubbed. Use a font stack that renders Khmer (Noto Sans Khmer).

## MICRO-INTERACTIONS
Add-to-cart button pop, cart badge bump, status badge colour transition, toast slide-in, skeleton shimmer, smooth drawer/dialog animations
(150-250ms, ease-out). Optimistic UI everywhere a toggle or stepper is used, with rollback and a toast on failure.

## DELIVERABLES
1. `src/design/tokens.css` + Tailwind config with the tokens above.
2. `src/components/ui/*` shared components.
3. Feature folders: `features/auth`, `features/menu`, `features/orders`, `features/pos`, `features/kitchen`, `features/admin`.
4. Realistic seed/mock data (12 menu items with Unsplash-style image URLs or placeholders, 10 tables, 8 orders in mixed statuses) so every screen looks alive.
5. A short `UI_GUIDE.md`: tokens, component list, status-colour table, and screenshots checklist.

## ACCEPTANCE CHECKLIST (verify before finishing each screen)
- [ ] Works at 360px (customer) and 1024px (POS) and 1920px (KDS) with no horizontal scroll
- [ ] Loading, empty, error and offline states exist
- [ ] Dark mode has no unreadable text
- [ ] All interactive elements reachable by keyboard; focus visible
- [ ] Status colours and table colours match the design system everywhere
- [ ] No hard-coded colours or prices; everything from tokens/helpers

Build in this order: design tokens + shared components, Customer menu, Order tracking, Waiter POS, Kitchen Display, Admin dashboard.
Show me each screen when finished and wait for feedback before the next.
