-- PostgreSQL schema for PriceWise

CREATE TABLE IF NOT EXISTS products (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,
  image      VARCHAR(500),
  category   VARCHAR(100),
  brand      VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS product_keywords (
  id         SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  keyword    VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS stores (
  id       SERIAL PRIMARY KEY,
  name     VARCHAR(100) NOT NULL UNIQUE,
  logo     VARCHAR(10),
  color    VARCHAR(20),
  base_url VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS product_prices (
  id             SERIAL PRIMARY KEY,
  product_id     INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  store_id       INT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  price          DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2),
  discount       INT DEFAULT 0,
  rating         DECIMAL(2, 1) DEFAULT 0,
  reviews        INT DEFAULT 0,
  product_url    VARCHAR(500),
  in_stock       BOOLEAN DEFAULT TRUE,
  delivery_days  INT DEFAULT 3,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (product_id, store_id)
);

CREATE TABLE IF NOT EXISTS search_history (
  id           SERIAL PRIMARY KEY,
  query        VARCHAR(255) NOT NULL,
  result_count INT DEFAULT 0,
  searched_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_search_query       ON search_history (query);
CREATE INDEX IF NOT EXISTS idx_search_searched_at ON search_history (searched_at);

CREATE TABLE IF NOT EXISTS price_alerts (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL,
  product_name  VARCHAR(500) NOT NULL,
  product_image VARCHAR(500),
  search_query  VARCHAR(255) NOT NULL,
  store_name    VARCHAR(100),
  target_price  DECIMAL(10, 2) NOT NULL,
  current_price DECIMAL(10, 2) NOT NULL,
  product_url   VARCHAR(500),
  is_active     BOOLEAN DEFAULT TRUE,
  last_checked  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_alerts_email  ON price_alerts (email);
CREATE INDEX IF NOT EXISTS idx_alerts_active ON price_alerts (is_active);

CREATE TABLE IF NOT EXISTS reviews (
  id            SERIAL PRIMARY KEY,
  product_key   VARCHAR(200) NOT NULL,
  product_name  VARCHAR(500) NOT NULL,
  reviewer_name VARCHAR(100) NOT NULL DEFAULT 'Anonymous',
  rating        SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_reviews_product_key ON reviews (product_key);

CREATE TABLE IF NOT EXISTS price_history (
  id           SERIAL PRIMARY KEY,
  product_name VARCHAR(500) NOT NULL,
  store_name   VARCHAR(100) NOT NULL,
  price        DECIMAL(10, 2) NOT NULL,
  recorded_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_price_history_product  ON price_history (product_name);
CREATE INDEX IF NOT EXISTS idx_price_history_recorded ON price_history (recorded_at);
