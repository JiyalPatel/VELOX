# VELOX — URL Shortener, Custom QR Studio & Click Analytics

VELOX is a full-stack MERN web application that combines fast URL shortening, a browser-based customizable QR code studio, and click analytics in a clean, editorial workspace.

---

## Features

- **Google OAuth Authentication:** Sign in securely with Google OAuth 2.0 and MongoDB-backed server-side HTTP-only sessions (no passwords stored).
- **URL Management:** Create short links with random base62 codes or custom aliases (with live availability checks), set optional titles and expiry dates, search/filter links, toggle active status, and edit or delete destinations.
- **Fast Short-Link Redirection (`/s/:shortCode`):** Validates link existence, active status, and expiry before redirecting via HTTP `302`, with friendly error pages for invalid, disabled, or expired links.
- **Custom QR Studio & Library:** Generate QR codes client-side using `qr-code-styling` with customizable dot patterns, eye shapes, colors, linear gradients, center logo uploads, frames, and CTA text. Export as PNG or SVG and save configurations to your library.
- **Click Analytics & Dashboard:** Track daily click trends, device types, browsers, top referrers, and popular links powered by MongoDB aggregation pipelines and Recharts visualizations.
- **Security & Account Controls:** Request validation with Zod, Helmet security headers, endpoint rate limiting, strict resource ownership checks, and permanent account deletion with cascading data cleanup.

---

## Tech Stack

### Frontend
- **React 19** + **Vite** (JavaScript)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **React Router 7**
- **Axios** (centralized credentialed API client)
- **Recharts** (click trends & link performance charts)
- **`qr-code-styling`** (client-side QR generation & PNG/SVG export)
- **Lucide React** (icons)

### Backend
- **Node.js** + **Express.js** (ES Modules)
- **MongoDB Atlas** + **Mongoose**
- **Passport.js** (`passport-google-oauth20`)
- **`express-session`** + **`connect-mongo`** (persistent server-side sessions)
- **Zod** (request validation)
- **Helmet** & **`express-rate-limit`** (security headers & abuse protection)
- **`ua-parser-js`** (device & browser parsing)

---

## Project Structure

```text
VELOX/
├── backend/
│   ├── src/
│   │   ├── config/          # Env loader, MongoDB connection, Passport, Session store
│   │   ├── models/          # User, Link, ClickEvent, QRDesign
│   │   ├── routes/          # Auth, Links, Redirects, Analytics, QR, Dashboard, Health
│   │   ├── controllers/     # HTTP request/response handlers
│   │   ├── services/        # Business logic & MongoDB aggregations
│   │   ├── middleware/      # Auth guard, Zod validation, rate limits, error handling
│   │   ├── utils/           # URL normalization & short-code generation
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/      # Reusable UI, Recharts, and QR preview components
    │   ├── context/         # AuthContext
    │   ├── hooks/           # useAuth
    │   ├── layouts/         # Responsive DashboardLayout
    │   ├── pages/           # Landing, Login, Dashboard, Links, QRStudio, QRLibrary, Analytics, Settings
    │   ├── services/        # Centralized Axios client & API modules
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## API Overview

| Group | Endpoints | Description |
|---|---|---|
| **Health** | `GET /api/health` | Service & database status |
| **Auth** | `GET /auth/google`, `GET /auth/google/callback`, `GET /auth/me`, `POST /auth/logout`, `DELETE /auth/account` | Google OAuth login, session check, logout, and account deletion |
| **Links** | `POST /api/links`, `GET /api/links`, `GET /api/links/check-alias`, `GET /api/links/:id`, `PATCH /api/links/:id`, `DELETE /api/links/:id` | Create, search, check alias, update, and delete short links |
| **Redirect** | `GET /s/:shortCode` | Resolve short link, log click event, and redirect (`302`) |
| **Analytics** | `GET /api/analytics/overview`, `GET /api/analytics/trends`, `GET /api/analytics/links/:id` | Click trends and device/browser/referrer breakdowns |
| **QR Designs** | `POST /api/qr`, `GET /api/qr`, `GET /api/qr/:id`, `PATCH /api/qr/:id`, `DELETE /api/qr/:id` | Save, list, update, and delete QR styling configurations |
| **Dashboard** | `GET /api/dashboard/overview`, `GET /api/dashboard/recent-links`, `GET /api/dashboard/popular-links`, `GET /api/dashboard/activity` | User-scoped summary metrics and recent activity |

---

## Getting Started (Local Development)

### Prerequisites
- **Node.js** (v20+ recommended)
- **MongoDB Atlas** cluster (with your IP whitelisted in Network Access)
- **Google Cloud Console** OAuth 2.0 Client ID & Secret

### 1. Clone the repository
```bash
git clone https://github.com/JiyalPatel/VELOX.git
cd VELOX
```

### 2. Configure and start the Backend
```bash
cd backend
npm install
cp .env.example .env
```
Update `backend/.env` with your MongoDB Atlas URI, `SESSION_SECRET`, and Google OAuth credentials (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL=http://localhost:5000/auth/google/callback`), then start the server:
```bash
npm run dev
```

### 3. Configure and start the Frontend
```bash
cd ../frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` points to your backend (`VITE_API_URL=http://localhost:5000`), then start Vite:
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.
