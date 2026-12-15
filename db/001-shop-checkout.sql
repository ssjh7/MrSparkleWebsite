CREATE TABLE IF NOT EXISTS live_shop_products (
  sku_id TEXT PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  stripe_price TEXT NOT NULL UNIQUE CHECK (stripe_price GLOB 'price_*'),
  unit_cents INTEGER NOT NULL CHECK (unit_cents BETWEEN 50 AND 1000000),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  pickup_enabled INTEGER NOT NULL DEFAULT 0 CHECK (pickup_enabled IN (0,1))
) STRICT;

CREATE TABLE IF NOT EXISTS live_shop_orders (
  id TEXT PRIMARY KEY,
  basket_key TEXT NOT NULL,
  lines TEXT NOT NULL CHECK (json_valid(lines)),
  total_cents INTEGER NOT NULL CHECK (total_cents BETWEEN 50 AND 2000000),
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved','paid','expired','rejected')),
  session_id TEXT UNIQUE,
  event_id TEXT UNIQUE,
  paid_at INTEGER
) STRICT;

CREATE TABLE IF NOT EXISTS live_shop_rate_limit (
  bucket TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK (attempts >= 1),
  expires_at INTEGER NOT NULL
) STRICT;

-- In the same statement that creates an order, check price/stock again and hold it.
CREATE TRIGGER IF NOT EXISTS live_shop_reserve_stock
AFTER INSERT ON live_shop_orders
WHEN NEW.status = 'reserved'
BEGIN
  SELECT CASE WHEN EXISTS (
    SELECT 1 FROM json_each(NEW.lines) j
    LEFT JOIN live_shop_products p ON p.sku_id = json_extract(j.value,'$.id')
    WHERE p.sku_id IS NULL OR p.pickup_enabled <> 1
       OR p.stock < json_extract(j.value,'$.qty')
       OR p.unit_cents <> json_extract(j.value,'$.cents')
       OR p.stripe_price <> json_extract(j.value,'$.price')
  ) THEN RAISE(ABORT, 'stock_or_price_changed') END;
  UPDATE live_shop_products
     SET stock = stock - (SELECT json_extract(j.value,'$.qty') FROM json_each(NEW.lines) j
                          WHERE json_extract(j.value,'$.id') = live_shop_products.sku_id)
   WHERE sku_id IN (SELECT json_extract(value,'$.id') FROM json_each(NEW.lines));
END;

CREATE TRIGGER IF NOT EXISTS live_shop_release_stock
AFTER UPDATE OF status ON live_shop_orders
WHEN OLD.status = 'reserved' AND NEW.status IN ('expired','rejected')
BEGIN
  UPDATE live_shop_products
     SET stock = stock + (SELECT json_extract(j.value,'$.qty') FROM json_each(OLD.lines) j
                          WHERE json_extract(j.value,'$.id') = live_shop_products.sku_id)
   WHERE sku_id IN (SELECT json_extract(value,'$.id') FROM json_each(OLD.lines));
END;
