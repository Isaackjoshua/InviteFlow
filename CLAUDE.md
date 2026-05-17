# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**InviteFlow** — a full-stack Event Invitation Management System.
Working directory: `inviteflow/` (monorepo with npm workspaces).

---

## Commands

### Development

```bash
# From inviteflow/ — run both servers concurrently
npm run dev

# Individual servers
npm run dev:server    # Express on :5000
npm run dev:client    # Vite React on :5173
```

### Database (run from inviteflow/)

```bash
npm run db:generate   # Regenerate Prisma client after schema changes
npm run db:migrate    # Create + run a new migration (prompts for name)
npm run db:seed       # Seed default templates, demo org, and users
npm run db:studio     # Open Prisma Studio at :5555
npm run db:reset      # Drop + recreate DB and re-run all migrations
```

### Start PostgreSQL (Docker)

```bash
cd inviteflow && docker-compose up -d postgres
```

---

## Architecture

### Monorepo layout

```
inviteflow/
├── client/               # React SPA (Vite, Tailwind)
│   └── src/
│       ├── api/          # api/index.js exports named API objects (eventsAPI, etc.)
│       ├── components/   # ui/ (Button, Input, Card, Modal, Badge) and layout/
│       ├── hooks/        # useAuth.jsx — AuthContext + AuthProvider
│       └── pages/        # Route-level pages; nested under Events/, Templates/, Users/
├── server/
│   └── src/
│       ├── config/       # index.js — single config object from env vars
│       ├── controllers/  # One file per resource; thin, use apiResponse helpers
│       ├── middleware/    # auth.js (authenticate, authorize), upload.js, errorHandler.js
│       ├── routes/       # Express routers; controllers handle logic
│       ├── services/     # qrService, cardService, whatsappService, smsService, codeService
│       └── utils/        # prisma.js (singleton), apiResponse.js, logger.js
└── prisma/               # schema.prisma + seed.js
```

### Auth flow

JWT in `Authorization: Bearer <token>`. `authenticate` middleware attaches full `req.user` (with `organization`). `authorize(...roles)` gates by role. Roles: `SUPER_ADMIN > ADMIN > SCANNER`.

### Role scoping

- SUPER_ADMIN — unrestricted
- ADMIN — scoped to `user.organizationId`; event queries filter by `organizationId`
- SCANNER — scoped to `user.eventId`; can only call `/api/verify/scan`

### Twilio / external services

Both `whatsappService.js` and `smsService.js` auto-detect missing credentials and fall back to `console.log` mock mode. No changes needed to test the happy path without real credentials.

### Card generation

`cardService.js` launches Puppeteer headlessly, renders the event template HTML with filled-in variables (via `renderTemplate()`), and screenshots it to `server/uploads/cards/`. The endpoint `POST /api/events/:id/invitees/generate-cards` does this for all invitees in bulk.

### Real-time check-in

Socket.io server runs on the same HTTP server. Clients join room `event:<eventId>`. The `/scan` endpoint should emit `checkin` to the room after a successful check-in (LiveView.jsx auto-polls as backup).

---

## Key conventions

- API responses always use `apiResponse.js` helpers: `success()`, `error()`, `paginated()`
- All controllers are wrapped by `express-async-errors` — throw freely, errorHandler catches
- Client API calls live in `client/src/api/index.js`; each domain has a named export object
- Tailwind only (no CSS modules); `cn()` utility in `lib/utils.js` merges classes
- The client proxies `/api` and `/uploads` to `localhost:5000` via Vite config

---

## Environment

Copy `.env.example` → `server/.env`. Required for full operation:

```
DATABASE_URL, JWT_SECRET, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
TWILIO_WHATSAPP_NUMBER, TWILIO_SMS_NUMBER
```

Default seed credentials: `admin@inviteflow.com / admin123`
