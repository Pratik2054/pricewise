# PriceWise — Unified Price Comparison Platform

Compare product prices, flights, and trains across India's top providers — all in one place.

> **Live demo:** _link after deployment_  
> **Backend API:** _link after deployment_

---

## Screenshots

### Home — Hero & Search
![Hero](screenshots/hero.png)

### Home — Stats, Categories & Travel Routes
![Home Sections](screenshots/home-sections.png)

### Product Search Results
![Product Results](screenshots/product-results.png)

### Flight Search Results
![Flight Results](screenshots/flight-results.png)

### Flight Detail Drawer
![Flight Detail](screenshots/flight-detail.png)

### AI Assistant
![AI Assistant](screenshots/ai-assistant.png)

### Train Search Results
![Train Results](screenshots/train-results.png)

### Train Detail Drawer
![Train Detail](screenshots/train-detail.png)

### Saved Items
![Saved Items](screenshots/saved-items.png)

---

## Features

### Product Comparison
- Search across Amazon, Flipkart, Croma, and more in real time
- Side-by-side price table with discount %, ratings, delivery time
- Price history chart per product
- Set price drop alerts — get an email when the price falls

### Travel
- **Flights** — search by route, date, class; compare fares across airlines
- **Trains** — search IRCTC-style with class selection (SL, 3A, 2A, 1A)
- Interactive route map for flight and train journeys

### User Accounts
- Three auth methods: Email/password, Google OAuth, Email OTP
- Search history synced across devices
- Wishlist — save products, flights, or trains
- Profile management (update name, change password)

### Other
- AI assistant powered by Groq (LLaMA 3)
- Reviews with star ratings per product
- Dark mode
- Share results via link
- Fully responsive — mobile, tablet, desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, Framer Motion |
| Backend | Node.js, Express |
| Database | PostgreSQL |
| Auth | JWT, bcrypt, Google OAuth 2.0, Nodemailer OTP |
| APIs | SerpAPI (products), RapidAPI (flights/trains), Groq (AI) |
| DevOps | Docker, Docker Compose, Render |

---

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  React (Vite)   │────▶│  Express API    │────▶│   PostgreSQL    │
│  port 4000      │     │  port 5001      │     │   port 5432     │
│  nginx (prod)   │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┼────────────┐
                    ▼            ▼            ▼
                 SerpAPI     RapidAPI      Groq AI
               (products)  (flights/    (LLaMA 3)
                            trains)
```

---

## Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) and Docker Compose
- Node.js 20+ (for local dev without Docker)

### 1. Clone and configure

```bash
git clone https://github.com/yourusername/pricewise.git
cd pricewise

cp .env.example .env
# Edit .env and fill in your API keys (see below)
```

### 2. Required environment variables

```env
# Database
DB_USER=compareuser
DB_PASSWORD=your_password
DB_NAME=compareprices

# Auth
JWT_SECRET=your_long_random_secret_min_32_chars

# Google OAuth (optional — OTP login works without it)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# External APIs
SERPAPI_KEY=       # serpapi.com — product search
RAPIDAPI_KEY=      # rapidapi.com — flights & trains
GROQ_API_KEY=      # console.groq.com — AI assistant

# Email / SMTP (Brevo free tier works)
SMTP_HOST=smtp-relay.brevo.com
SMTP_PORT=587
SMTP_USER=your_brevo_smtp_user
SMTP_PASS=your_brevo_smtp_password
SMTP_FROM=you@example.com

# URLs
CLIENT_URL=http://localhost:4000
SERVER_URL=http://localhost:5001
VITE_API_URL=http://localhost:5001
```

### 3. Run with Docker

```bash
docker compose up -d --build
```

| Service | URL |
|---|---|
| Frontend | http://localhost:4000 |
| API | http://localhost:5001/api/health |
| PostgreSQL | localhost:5432 |

### 4. Run locally (without Docker)

```bash
# Terminal 1 — backend
cd server
npm install
npm run dev

# Terminal 2 — frontend
cd client
npm install
npm run dev
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Register with email + password |
| POST | `/api/auth/login` | Login with email + password |
| GET | `/api/auth/google` | Initiate Google OAuth |
| POST | `/api/auth/otp/send` | Send OTP to email |
| POST | `/api/auth/otp/verify` | Verify OTP and login |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/products/search?q=` | Search products |
| GET | `/api/flights/search` | Search flights |
| GET | `/api/trains/search` | Search trains |
| GET | `/api/alerts` | Get price alerts by email |
| POST | `/api/alerts` | Create price alert |
| GET | `/api/wishlist` | Get saved items |
| POST | `/api/wishlist` | Save an item |
| GET | `/api/history` | Get search history |
| POST | `/api/ai/chat` | AI assistant |

---

## Deployment (Render)

This project includes a `render.yaml` for one-click deployment to [Render](https://render.com).

1. Push the repo to GitHub
2. Go to Render → **New → Blueprint** → connect your repo
3. Render will automatically provision:
   - A free PostgreSQL database
   - A Node.js web service (backend)
   - A static site (frontend)
4. Set the `sync: false` env vars in the Render dashboard (API keys, SMTP)

The server reads `DATABASE_URL` automatically from Render's managed database — no manual DB config needed.

---

## Project Structure

```
pricewise/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth, Theme, Toast, Wishlist, History
│   │   ├── pages/           # Route-level page components
│   │   └── index.css        # Global styles + design tokens
│   └── Dockerfile
│
├── server/                  # Express backend
│   ├── src/
│   │   ├── controllers/     # alertController, reviewController
│   │   ├── db/              # PostgreSQL connection + queries
│   │   ├── middleware/       # JWT auth middleware
│   │   ├── routes/          # All API route handlers
│   │   └── services/        # priceChecker cron, email, search
│   └── Dockerfile
│
├── docker-compose.yml       # Local dev stack
├── render.yaml              # One-click Render deployment
└── .env.example             # Environment variable template
```

---

## Key Implementation Details

**Price drop alerts** — A `node-cron` job runs daily at 9 AM IST. It re-searches each active alert, compares the latest price to the user's target, and sends an email via Nodemailer if the price dropped. The alert is then deactivated to prevent repeat emails.

**Authentication** — JWT tokens (30-day expiry) are issued on signup/login/OTP verify/Google OAuth. The same `issueToken()` function handles all four flows. Passwords are hashed with bcrypt (10 rounds).

**PostgreSQL migration** — Originally MySQL. Migrated to PostgreSQL for Render compatibility. Key changes: `$1` params, `RETURNING id` on inserts, `ON CONFLICT DO UPDATE` instead of `ON DUPLICATE KEY`, `= ANY($1)` for array membership.

---

## License

MIT
