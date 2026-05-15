require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { testConnection, pool } = require('./db/connection');
const productRoutes = require('./routes/products');
const alertRoutes = require('./routes/alerts');
const reviewRoutes = require('./routes/reviews');
const flightRoutes = require('./routes/flights');
const busRoutes = require('./routes/buses');
const trainRoutes = require('./routes/trains');
const authRoutes = require('./routes/auth');
const historyRoutes = require('./routes/history');
const wishlistRoutes = require('./routes/wishlist');
const aiRoutes = require('./routes/ai');
const hotelRoutes = require('./routes/hotels');
const cabRoutes = require('./routes/cabs');
const profileRoutes = require('./routes/profile');
const { startPriceChecker } = require('./services/priceChecker');

const app = express();
const PORT = process.env.PORT || 5001;

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map(o => o.trim())
  : ['http://localhost:4000'];
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/products', productRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/flights', flightRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/trains', trainRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/cabs', cabRoutes);
app.use('/api/profile', profileRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

async function start() {
  let retries = 10;
  while (retries > 0) {
    try {
      await testConnection();
      break;
    } catch {
      retries--;
      if (retries === 0) {
        console.error('Could not connect to PostgreSQL after retries. Starting in offline mode.');
        break;
      }
      console.log(`PostgreSQL not ready, retrying in 3s... (${retries} retries left)`);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  if (retries > 0) {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id            SERIAL PRIMARY KEY,
        name          VARCHAR(100) NOT NULL,
        email         VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL DEFAULT '',
        google_id     VARCHAR(255) DEFAULT NULL,
        created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_search_history (
        id         SERIAL PRIMARY KEY,
        user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type       VARCHAR(20) NOT NULL CHECK (type IN ('product','flight','bus','train','hotel','cab')),
        query      JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS wishlists (
        id         SERIAL PRIMARY KEY,
        user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type       VARCHAR(20) NOT NULL CHECK (type IN ('product','flight','bus','train','hotel','cab')),
        item_key   VARCHAR(255) NOT NULL,
        item_data  JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, item_key)
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS otp_codes (
        id         SERIAL PRIMARY KEY,
        email      VARCHAR(255) NOT NULL,
        code       VARCHAR(6) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        used       BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_otp_email ON otp_codes (email)`);
    startPriceChecker();
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start();
