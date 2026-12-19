ALTER TABLE products ADD COLUMN image_url text NOT NULL DEFAULT '/images/standby.svg';
UPDATE products SET image_url = '/images/' || id || '.webp';
CREATE UNIQUE INDEX products_unique_name ON products (lower(name));

-- Keep photo bytes out of normal catalogue and order queries.
CREATE TABLE product_photos (
    product_id varchar(64) PRIMARY KEY REFERENCES products(id),
    jpeg bytea NOT NULL
);

ALTER TABLE order_items ADD COLUMN image_url text;
UPDATE order_items SET image_url = products.image_url
FROM products WHERE products.id = order_items.product_id;
ALTER TABLE order_items ALTER COLUMN image_url SET NOT NULL;

CREATE TABLE product_questions (
    id uuid PRIMARY KEY,
    product_id varchar(64) NOT NULL REFERENCES products(id),
    account_id varchar(160) NOT NULL REFERENCES accounts(id),
    question varchar(500) NOT NULL CHECK (btrim(question) <> ''),
    asked_at timestamptz NOT NULL,
    answer varchar(1000) CHECK (btrim(answer) <> ''),
    answered_at timestamptz,
    answered_by varchar(160) REFERENCES accounts(id),
    CHECK ((answer IS NULL) = (answered_at IS NULL) AND (answer IS NULL) = (answered_by IS NULL))
);
CREATE INDEX questions_by_account ON product_questions (account_id, asked_at DESC);
