const { pool } = require('./connection');

async function searchProducts(query) {
  const q = `%${query}%`;

  const { rows: products } = await pool.query(
    `SELECT DISTINCT p.id, p.name, p.image, p.category, p.brand
     FROM products p
     LEFT JOIN product_keywords pk ON pk.product_id = p.id
     WHERE p.name ILIKE $1
        OR p.brand ILIKE $1
        OR p.category ILIKE $1
        OR pk.keyword ILIKE $1
     ORDER BY
       CASE
         WHEN p.name ILIKE $1 THEN 0
         WHEN p.brand ILIKE $1 THEN 1
         ELSE 2
       END
     LIMIT 10`,
    [q]
  );

  if (products.length === 0) return [];

  const productIds = products.map((p) => p.id);

  const { rows: prices } = await pool.query(
    `SELECT
       pp.product_id,
       s.name AS store,
       s.logo,
       s.color,
       pp.price,
       pp.original_price,
       pp.discount,
       pp.rating,
       pp.reviews,
       pp.product_url AS url,
       pp.in_stock,
       pp.delivery_days
     FROM product_prices pp
     JOIN stores s ON s.id = pp.store_id
     WHERE pp.product_id = ANY($1)
     ORDER BY pp.price ASC`,
    [productIds]
  );

  return products.map((product) => ({
    ...product,
    stores: prices
      .filter((p) => p.product_id === product.id)
      .map(({ product_id, ...rest }) => ({
        ...rest,
        price: parseFloat(rest.price),
        original_price: parseFloat(rest.original_price),
        rating: parseFloat(rest.rating),
        discount: parseInt(rest.discount, 10),
        reviews: parseInt(rest.reviews, 10),
        delivery_days: parseInt(rest.delivery_days, 10),
        in_stock: Boolean(rest.in_stock),
      })),
  }));
}

async function logSearch(query, resultCount) {
  await pool.query(
    'INSERT INTO search_history (query, result_count) VALUES ($1, $2)',
    [query, resultCount]
  );
}

async function getPopularSearches() {
  const { rows } = await pool.query(
    `SELECT query, COUNT(*) as count
     FROM search_history
     WHERE searched_at >= NOW() - INTERVAL '7 days'
     GROUP BY query
     ORDER BY count DESC
     LIMIT 8`
  );
  return rows;
}

async function getAllProducts() {
  const { rows: products } = await pool.query(
    'SELECT id, name, image, category, brand FROM products ORDER BY id'
  );
  return products;
}

module.exports = { searchProducts, logSearch, getPopularSearches, getAllProducts };
