-- =====================================================================
-- Restaurant Order Management System : PostgreSQL 14+ script
-- Compatible with the Spring Boot entities (same table/column names).
-- Usage for a clean throwaway database only:
--   createdb restaurant_oms
--   psql -d restaurant_oms -f restaurant_oms.sql
-- WARNING: this standalone script drops and recreates application tables.
-- Do not run it against a database already managed by Flyway (V1/V2).
-- =====================================================================
-- Intended database name when running this standalone script: restaurant_oms
Owner: postgres
-- 0. RESET (development only) ----------------------------------------
DROP VIEW  IF EXISTS v_order_details, v_active_orders, v_daily_revenue, v_top_items, v_revenue_by_category CASCADE;
DROP TABLE IF EXISTS order_items, orders, dining_tables, menu_items, categories, users CASCADE;
DROP FUNCTION IF EXISTS fn_touch_updated_at(), fn_guard_order_status() CASCADE;

-- 1. TABLES -----------------------------------------------------------
CREATE TABLE users (
    id            BIGSERIAL    PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL
                  CHECK (role IN ('ADMIN','MANAGER','WAITER','KITCHEN','CUSTOMER')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE categories (
    id            BIGSERIAL    PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    display_order INT          NOT NULL DEFAULT 0
);

CREATE TABLE menu_items (
    id             BIGSERIAL     PRIMARY KEY,
    category_id    BIGINT        NOT NULL REFERENCES categories(id),
    name           VARCHAR(150)  NOT NULL,
    description    TEXT,
    price          NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    image_url      VARCHAR(500),
    is_available   BOOLEAN       NOT NULL DEFAULT TRUE,
    stock_quantity INT           CHECK (stock_quantity IS NULL OR stock_quantity >= 0), -- NULL = unlimited
    allergens      TEXT[]        NOT NULL DEFAULT '{}',
    dietary_tags   TEXT[]        NOT NULL DEFAULT '{}'
);

CREATE TABLE dining_tables (
    id           BIGSERIAL    PRIMARY KEY,
    table_number INT          NOT NULL UNIQUE,
    capacity     INT          NOT NULL CHECK (capacity > 0),
    status       VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE'
                 CHECK (status IN ('AVAILABLE','OCCUPIED','RESERVED')),
    qr_code_url  VARCHAR(500)
);

CREATE TABLE orders (
    id              BIGSERIAL     PRIMARY KEY,
    table_id        BIGINT        REFERENCES dining_tables(id),       -- NULL for takeaway
    customer_id     BIGINT        REFERENCES users(id),
    created_by      BIGINT        REFERENCES users(id),
    order_type      VARCHAR(20)   NOT NULL CHECK (order_type IN ('DINE_IN','TAKEAWAY')),
    status          VARCHAR(20)   NOT NULL DEFAULT 'PENDING'
                    CHECK (status IN ('PENDING','PREPARING','READY','SERVED','CANCELLED')),
    payment_status  VARCHAR(20)   NOT NULL DEFAULT 'UNPAID'
                    CHECK (payment_status IN ('UNPAID','PAID')),
    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0),
    total_amount    NUMERIC(10,2) NOT NULL CHECK (total_amount >= 0),
    notes           VARCHAR(500),
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CONSTRAINT chk_dine_in_has_table CHECK (order_type <> 'DINE_IN' OR table_id IS NOT NULL),
    CONSTRAINT chk_takeaway_no_table CHECK (order_type <> 'TAKEAWAY' OR table_id IS NULL)
);

CREATE TABLE order_items (
    id                   BIGSERIAL     PRIMARY KEY,
    order_id             BIGINT        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id         BIGINT        NOT NULL REFERENCES menu_items(id),
    quantity             INT           NOT NULL CHECK (quantity > 0),
    unit_price           NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),   -- price snapshot at order time
    special_instructions VARCHAR(255)
);

-- 2. INDEXES ----------------------------------------------------------
CREATE INDEX idx_menu_items_category ON menu_items(category_id);
CREATE INDEX idx_orders_status       ON orders(status);
CREATE INDEX idx_orders_table        ON orders(table_id);
CREATE INDEX idx_orders_customer     ON orders(customer_id);
CREATE INDEX idx_orders_created      ON orders(created_at);
CREATE INDEX idx_orders_paid_created ON orders(created_at) WHERE payment_status = 'PAID';
CREATE INDEX idx_order_items_order   ON order_items(order_id);
CREATE INDEX idx_order_items_menu    ON order_items(menu_item_id);

-- 3. TRIGGERS ---------------------------------------------------------
-- 3.1 keep orders.updated_at current
CREATE FUNCTION fn_touch_updated_at() RETURNS trigger AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_touch
BEFORE UPDATE ON orders
FOR EACH ROW EXECUTE FUNCTION fn_touch_updated_at();

-- 3.2 enforce the legal status flow at database level
--     PENDING -> PREPARING -> READY -> SERVED ; PENDING/PREPARING -> CANCELLED
CREATE FUNCTION fn_guard_order_status() RETURNS trigger AS $$
BEGIN
    IF NEW.status = OLD.status THEN
        RETURN NEW;
    END IF;
    IF NOT (   (OLD.status = 'PENDING'   AND NEW.status IN ('PREPARING','CANCELLED'))
            OR (OLD.status = 'PREPARING' AND NEW.status IN ('READY','CANCELLED'))
            OR (OLD.status = 'READY'     AND NEW.status = 'SERVED')) THEN
        RAISE EXCEPTION 'Illegal order status transition % -> %', OLD.status, NEW.status
              USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_status_guard
BEFORE UPDATE OF status ON orders
FOR EACH ROW EXECUTE FUNCTION fn_guard_order_status();

-- 4. VIEWS ------------------------------------------------------------
-- Kitchen board
CREATE VIEW v_active_orders AS
SELECT o.id AS order_id, o.status, o.order_type, t.table_number, o.created_at,
       ROUND(EXTRACT(EPOCH FROM (now() - o.created_at)) / 60) AS minutes_waiting,
       mi.name AS item_name, oi.quantity, oi.special_instructions
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN menu_items  mi ON mi.id = oi.menu_item_id
LEFT JOIN dining_tables t ON t.id = o.table_id
WHERE o.status IN ('PENDING','PREPARING','READY')
ORDER BY o.created_at, o.id;

-- Full order lines
CREATE VIEW v_order_details AS
SELECT o.id AS order_id, o.created_at, o.status, o.payment_status, o.order_type, t.table_number,
       c.name AS customer_name, w.name AS created_by_name,
       mi.name AS item_name, oi.quantity, oi.unit_price,
       oi.quantity * oi.unit_price AS line_total,
       o.discount_amount, o.total_amount
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN menu_items  mi ON mi.id = oi.menu_item_id
LEFT JOIN dining_tables t ON t.id = o.table_id
LEFT JOIN users c ON c.id = o.customer_id
LEFT JOIN users w ON w.id = o.created_by;

-- Revenue = PAID orders only
CREATE VIEW v_daily_revenue AS
SELECT created_at::date AS day, COUNT(*) AS orders, SUM(total_amount) AS revenue,
       ROUND(AVG(total_amount), 2) AS avg_order_value
FROM orders
WHERE payment_status = 'PAID' AND status <> 'CANCELLED'
GROUP BY created_at::date
ORDER BY day DESC;

CREATE VIEW v_top_items AS
SELECT mi.id, mi.name, SUM(oi.quantity) AS units_sold, SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o      ON o.id = oi.order_id AND o.status <> 'CANCELLED'
JOIN menu_items mi ON mi.id = oi.menu_item_id
GROUP BY mi.id, mi.name
ORDER BY units_sold DESC;

CREATE VIEW v_revenue_by_category AS
SELECT c.name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi
JOIN orders o      ON o.id = oi.order_id AND o.payment_status = 'PAID' AND o.status <> 'CANCELLED'
JOIN menu_items mi ON mi.id = oi.menu_item_id
JOIN categories c  ON c.id = mi.category_id
GROUP BY c.name
ORDER BY revenue DESC;

-- 5. SEED DATA --------------------------------------------------------
-- Demo password for every seed user: Passw0rd!123   (bcrypt hash below, accepted by Spring Security)
INSERT INTO users (name, email, password_hash, role) VALUES
 ('Admin',    'admin@restaurant.com',    '$2b$10$hqACEDJhv.7uX9CMk4IQSOPHISh96aJ2Vhh9dHJN8uLm8RtPs/3j.', 'ADMIN'),
 ('Manager',  'manager@restaurant.com',  '$2b$10$hqACEDJhv.7uX9CMk4IQSOPHISh96aJ2Vhh9dHJN8uLm8RtPs/3j.', 'MANAGER'),
 ('Waiter',   'waiter@restaurant.com',   '$2b$10$hqACEDJhv.7uX9CMk4IQSOPHISh96aJ2Vhh9dHJN8uLm8RtPs/3j.', 'WAITER'),
 ('Kitchen',  'kitchen@restaurant.com',  '$2b$10$hqACEDJhv.7uX9CMk4IQSOPHISh96aJ2Vhh9dHJN8uLm8RtPs/3j.', 'KITCHEN'),
 ('Sok Dara', 'customer@restaurant.com', '$2b$10$hqACEDJhv.7uX9CMk4IQSOPHISh96aJ2Vhh9dHJN8uLm8RtPs/3j.', 'CUSTOMER');

INSERT INTO categories (name, display_order) VALUES
 ('Starters',1), ('Mains',2), ('Drinks',3), ('Desserts',4);

INSERT INTO menu_items (category_id, name, description, price, is_available, allergens, dietary_tags) VALUES
 (1,'Spring Rolls','Crispy vegetable rolls with sweet chili sauce',3.50,TRUE,'{gluten}','{vegetarian}'),
 (1,'Fish Amok','Khmer steamed fish curry in banana leaf',6.00,TRUE,'{fish}','{}'),
 (2,'Beef Lok Lak','Stir-fried beef with pepper-lime dip and rice',7.50,TRUE,'{soy}','{}'),
 (2,'Vegetable Fried Rice','Wok-fried rice with seasonal vegetables',4.50,TRUE,'{soy,egg}','{vegetarian}'),
 (3,'Iced Coffee','Strong coffee with condensed milk',2.00,TRUE,'{milk}','{vegetarian}'),
 (3,'Fresh Coconut','Served in the shell',2.50,TRUE,'{}','{vegan,gluten-free}'),
 (4,'Mango Sticky Rice','Sweet sticky rice with ripe mango',3.75,TRUE,'{}','{vegan,gluten-free}');

INSERT INTO dining_tables (table_number, capacity, qr_code_url)
SELECT n, CASE WHEN n <= 6 THEN 4 ELSE 6 END, '/menu?table=' || n FROM generate_series(1,10) n;

-- Sample orders (so dashboards and the kitchen board are not empty)
INSERT INTO orders (table_id, customer_id, created_by, order_type, status, payment_status, discount_amount, total_amount, created_at) VALUES
 (1, 5, 3, 'DINE_IN',  'SERVED',    'PAID',   0.00, 19.50, now() - interval '2 days'),
 (2, NULL, 3, 'DINE_IN',  'SERVED',    'PAID',   1.00, 15.25, now() - interval '1 day'),
 (NULL, 5, 5, 'TAKEAWAY', 'SERVED',    'PAID',   0.00,  7.50, now() - interval '3 hours'),
 (3, NULL, 3, 'DINE_IN',  'PREPARING', 'UNPAID', 0.00, 11.25, now() - interval '12 minutes'),
 (4, NULL, 3, 'DINE_IN',  'PENDING',   'UNPAID', 0.00,  8.00, now() - interval '2 minutes');

INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, special_instructions) VALUES
 (1,3,2,7.50,'no pepper'), (1,5,1,2.00,NULL), (1,6,1,2.50,NULL),
 (2,2,1,6.00,NULL), (2,4,1,4.50,NULL), (2,5,1,2.00,NULL), (2,7,1,3.75,'extra mango'),
 (3,3,1,7.50,NULL),
 (4,3,1,7.50,'well done'), (4,7,1,3.75,NULL),
 (5,1,1,3.50,NULL), (5,4,1,4.50,'no egg');

UPDATE dining_tables SET status = 'OCCUPIED' WHERE table_number IN (3,4);
UPDATE dining_tables SET status = 'RESERVED' WHERE table_number = 10;

-- 6. SAMPLE QUERIES (for your report / demo) --------------------------
-- 6.1 Kitchen board                  : SELECT * FROM v_active_orders;
-- 6.2 Revenue per day                : SELECT * FROM v_daily_revenue;
-- 6.3 Top selling items              : SELECT * FROM v_top_items LIMIT 5;
-- 6.4 Revenue by category            : SELECT * FROM v_revenue_by_category;
-- 6.5 Free tables                    : SELECT table_number, capacity FROM dining_tables WHERE status = 'AVAILABLE';
-- 6.6 Items containing an allergen   : SELECT name FROM menu_items WHERE 'gluten' = ANY (allergens);
-- 6.7 Vegan items                    : SELECT name FROM menu_items WHERE 'vegan' = ANY (dietary_tags);
-- 6.8 Orders per waiter              : SELECT u.name, COUNT(*) FROM orders o JOIN users u ON u.id = o.created_by GROUP BY u.name;
-- 6.9 Test the status guard (should fail):
--     UPDATE orders SET status = 'SERVED' WHERE id = 5;
