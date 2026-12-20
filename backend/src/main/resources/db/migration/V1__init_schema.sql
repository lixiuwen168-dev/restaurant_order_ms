CREATE TABLE users (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL
                  CHECK (role IN ('ADMIN','MANAGER','WAITER','KITCHEN','CUSTOMER')),
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE categories (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(100) NOT NULL UNIQUE,
    display_order INT          NOT NULL DEFAULT 0
);

CREATE TABLE menu_items (
    id             BIGSERIAL PRIMARY KEY,
    category_id    BIGINT         NOT NULL REFERENCES categories(id),
    name           VARCHAR(150)   NOT NULL,
    description    TEXT,
    price          NUMERIC(10,2)  NOT NULL CHECK (price >= 0),
    image_url      VARCHAR(500),
    is_available   BOOLEAN        NOT NULL DEFAULT TRUE,
    stock_quantity INT            CHECK (stock_quantity IS NULL OR stock_quantity >= 0), -- NULL = unlimited
    allergens      TEXT[]         NOT NULL DEFAULT '{}',
    dietary_tags   TEXT[]         NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_menu_items_category ON menu_items(category_id);

CREATE TABLE dining_tables (
    id           BIGSERIAL PRIMARY KEY,
    table_number INT          NOT NULL UNIQUE,
    capacity     INT          NOT NULL CHECK (capacity > 0),
    status       VARCHAR(20)  NOT NULL DEFAULT 'AVAILABLE'
                 CHECK (status IN ('AVAILABLE','OCCUPIED','RESERVED')),
    qr_code_url  VARCHAR(500)
);

CREATE TABLE orders (
    id              BIGSERIAL PRIMARY KEY,
    table_id        BIGINT REFERENCES dining_tables(id),            -- NULL for takeaway
    customer_id     BIGINT REFERENCES users(id),
    created_by      BIGINT REFERENCES users(id),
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
    CONSTRAINT chk_dine_in_has_table CHECK (order_type <> 'DINE_IN' OR table_id IS NOT NULL)
);
CREATE INDEX idx_orders_status   ON orders(status);
CREATE INDEX idx_orders_table    ON orders(table_id);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_created  ON orders(created_at);

CREATE TABLE order_items (
    id                   BIGSERIAL PRIMARY KEY,
    order_id             BIGINT        NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    menu_item_id         BIGINT        NOT NULL REFERENCES menu_items(id),
    quantity             INT           NOT NULL CHECK (quantity > 0),
    unit_price           NUMERIC(10,2) NOT NULL CHECK (unit_price >= 0),  -- price snapshot
    special_instructions VARCHAR(255)
);
CREATE INDEX idx_order_items_order ON order_items(order_id);
