# InsightFlow AI

A full-stack AI-powered Business Intelligence dashboard, built from the
**"Synthetic Intelligence" / Dark Logic** Stitch design system.

> Glassmorphic dark UI · Neon-blue + purple accents · Inter + Space Grotesk
> typography · Real DB-backed metrics · Conversational AI assistant

---

## Stack

| Layer        | Tech                                                           |
| ------------ | -------------------------------------------------------------- |
| Framework    | **Next.js 14** (App Router, TypeScript)                        |
| Frontend     | React 18 · Tailwind CSS · Recharts · Material Symbols          |
| Backend      | Next.js API routes (Node runtime)                              |
| Database     | **SQLite** via `better-sqlite3` (zero-config, file-based)      |
| Auth         | JWT (`jose`) in httpOnly cookies · `bcryptjs` for passwords    |
| AI assistant | Pattern-matching engine over your own transactional data       |

Everything runs locally with one command — no API keys, no cloud accounts.

---

## Quick start

```bash
# 1. Install
npm install

# 2. Run
npm run dev
```

Open <http://localhost:3000>.

The first time you sign up:

- A SQLite database is created at `data/insightflow.db`
- Your account is seeded with **240 realistic transactions**, 5 AI insights,
  and 4 forecast predictions so the dashboard isn't empty.

---

## What's inside

### 7 routes

| Route                       | Description                                      |
| --------------------------- | ------------------------------------------------ |
| `/`                         | Marketing landing page (hero, features, pricing) |
| `/login` · `/signup`        | Auth screens with the "Welcome Back" Stitch UI   |
| `/dashboard`                | KPIs, sales velocity bar chart, segments donut, AI insights, LTV, perf |
| `/dashboard/analytics`      | Filters, projection chart, AI Action Center, paginated transactions table |
| `/dashboard/predictions`    | Forecast confidence, recharts line+area chart, risk factors, recommendations |
| `/dashboard/assistant`      | InsightFlow Assistant chat — every reply persists in SQLite |
| `/dashboard/settings`       | Profile, password, organization, API keys, theme picker |

### 14 API endpoints

```
POST   /api/auth/signup            — create user + seed demo data
POST   /api/auth/login             — set httpOnly session cookie
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/dashboard/kpis         — total revenue, growth, etc.
GET    /api/dashboard/sales-velocity?period=W|M|Y
GET    /api/dashboard/segments

GET    /api/insights               — AI insight cards

GET    /api/analytics/summary?dept=&stream=
GET    /api/analytics/transactions?page=&limit=&dept=&stream=

GET    /api/predictions            — forecast + recommendation cards

GET    /api/assistant/chat         — load active conversation
POST   /api/assistant/chat         — send message, get assistant reply (with chart)
DELETE /api/assistant/chat         — clear conversation

GET    /api/settings               — profile + api keys
PATCH  /api/settings/profile
PATCH  /api/settings/password
POST   /api/settings/api-keys      — generate (full key shown once)
DELETE /api/settings/api-keys?id=  — revoke
```

### Database

Tables: `users`, `transactions`, `insights`, `predictions`,
`conversations`, `messages`, `api_keys`. See `src/lib/db.ts`.

### The "AI"

`src/lib/ai.ts` is a pattern-matched responder that pulls from **your real
seeded transactions** to compose answers about department revenue and recent
deals — and returns chart payloads the chat UI renders inline. Try asking:

- "Show me Q3 sales trajectory" → bar chart of monthly growth
- "Revenue by department" → top departments computed from your DB
- "Any churn risk?" → line chart of weekly risk index
- "Forecast Q4" → revenue projection with confidence interval

Swap the file with a real LLM call (Anthropic/OpenAI) any time — same shape.

---

## Project layout

```
insightflow-ai/
├── data/                       SQLite lives here (created on first run)
├── src/
│   ├── app/
│   │   ├── layout.tsx          root + font imports
│   │   ├── globals.css         neo-glass, intelligence-gradient, etc.
│   │   ├── page.tsx            landing
│   │   ├── login/  signup/
│   │   ├── dashboard/
│   │   │   ├── layout.tsx      sidebar + topbar wrapper
│   │   │   ├── page.tsx
│   │   │   ├── analytics/
│   │   │   ├── predictions/
│   │   │   ├── assistant/
│   │   │   └── settings/
│   │   └── api/                14 endpoints
│   ├── components/             Sidebar, TopBar, Icon, KPICard, charts...
│   ├── lib/
│   │   ├── db.ts               SQLite wrapper + schema
│   │   ├── auth.ts             JWT, bcrypt, cookie helpers
│   │   ├── seed.ts             demo data bootstrapper
│   │   └── ai.ts               assistant engine
│   └── middleware.ts           protects /dashboard/*
├── tailwind.config.ts          full Synthetic Intelligence design tokens
└── package.json
```

---

## Configuration

Optional `.env.local`:

```bash
JWT_SECRET=replace-me-in-production
```

A safe default is used in development if you skip this.

---

## Production

```bash
npm run build
npm run start
```

The SQLite DB is just a file in `data/`. Move it with the app, or swap
`src/lib/db.ts` for Postgres / Turso / your DB of choice — the API routes
won't change.

---

## Design credits

UI translated from the **Synthetic Intelligence** Stitch design pack:
"Dark Logic" aesthetic — high-end minimalism + futuristic glassmorphism,
deep `#0f1418` canvases, neon-blue (`#89ceff`) primary, secondary purple
(`#ddb7ff`), tertiary amber (`#ffb86e`).

Fonts: **Inter** (body & headlines) · **Space Grotesk** (label-caps,
data-mono).

---

## License

MIT — do whatever you want with it.
