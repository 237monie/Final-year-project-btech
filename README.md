# AgriCoop — Agricultural Cooperative Management System

Full-stack MERN application for smallholder farmer cooperatives in Buea Municipality, Cameroon.

## Requirements

- Node.js 20+
- MongoDB 7.0+ (running locally or MongoDB Atlas)

## Quick Start

### 1. Configure environment

```bash
cp .env.example server/.env
# Edit server/.env and set your MONGODB_URI and JWT_SECRET
```

### 2. Install dependencies

```bash
# From the webApp root:
npm install             # installs concurrently
npm run install:all     # installs server + client deps
```

Or manually:
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed the database

```bash
npm run seed
# or: cd server && npm run seed
```

The seed script will print all login credentials to the console.

### 4. Run the application

```bash
npm run dev   # starts both server (port 5000) and client (port 5173) concurrently
```

Or run separately:
```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

Open: http://localhost:5173

---

## Default Login Credentials (after seeding)

| Role    | Email                  | Password      |
|---------|------------------------|---------------|
| Admin   | admin@agricoop.cm      | Admin@2024    |
| Manager | manager@agricoop.cm    | Manager@2024  |
| Farmer  | mbah@agri.cm           | Farmer@2024   |
| Farmer  | fon@agri.cm            | Farmer@2024   |
| Viewer  | tanyi@view.cm          | Viewer@2024   |

---

## Roles & Dashboards

| Role    | Dashboard          | Sign-up |
|---------|--------------------|---------|
| Admin   | /admin — System overview, user management, full reports | Seeded only |
| Manager | /manager — Farmer directory, loans, inventory, reports | Created by Admin |
| Farmer  | /farmer — Plots, inputs, produce, sales, loans | Self-registers |
| Viewer  | /viewer — Product catalog (view only) | Self-registers |

---

## Architecture

```
webApp/
├── server/          # Node.js + Express + MongoDB
│   ├── models/      # Mongoose schemas
│   ├── controllers/ # Business logic
│   ├── routes/      # API routers (/api/...)
│   ├── middleware/  # auth, errorHandler
│   ├── services/    # financeService, loanService
│   ├── utils/       # idGenerator, response helpers
│   └── seed/        # seed.js
└── client/          # React 18 + Vite
    └── src/
        ├── api/       # axios instance + per-module calls
        ├── context/   # AuthContext
        ├── components/# Layout, Modal, Charts, StatCard
        ├── pages/     # admin/, manager/, farmer/, viewer/, auth/
        └── styles/    # theme.css (--primary: #2e7d32)
```

## Currency

All monetary values are in **FCFA (Central African CFA Franc)**.
