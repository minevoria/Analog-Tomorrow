CREATE TABLE accounts (
    id varchar(160) PRIMARY KEY,
    email varchar(254) NOT NULL,
    account_role varchar(16) NOT NULL CHECK (account_role IN ('CUSTOMER', 'ADMIN'))
);

CREATE TABLE orders (
    id uuid PRIMARY KEY,
    account_id varchar(160) NOT NULL REFERENCES accounts(id),
    request_id uuid NOT NULL,
    placed_at timestamptz NOT NULL,
    total_cents bigint NOT NULL CHECK (total_cents > 0),
    full_name varchar(120) NOT NULL,
    street varchar(200) NOT NULL,
    city varchar(100) NOT NULL,
    postal_code varchar(24) NOT NULL,
    country varchar(100) NOT NULL,
    UNIQUE (account_id, request_id)
);
CREATE INDEX orders_history ON orders(account_id, placed_at DESC);

-- Keep price and name at purchase time even when a product changes.
CREATE TABLE order_items (
    order_id uuid NOT NULL REFERENCES orders(id),
    line_number integer NOT NULL,
    product_id varchar(64) NOT NULL REFERENCES products(id),
    product_name varchar(150) NOT NULL,
    price_cents integer NOT NULL CHECK (price_cents > 0),
    quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 1000),
    PRIMARY KEY (order_id, line_number),
    UNIQUE (order_id, product_id)
);
