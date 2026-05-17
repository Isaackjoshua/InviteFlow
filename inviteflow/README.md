# InviteFlow — Event Invitation Management System

Full-stack platform for managing event invitations: create events, manage invitees, generate QR-coded invitation cards, send via WhatsApp/SMS, and check guests in at the door.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL via Prisma ORM |
| Real-time | Socket.io |
| Messaging | Twilio (WhatsApp + SMS) |
| Cards | Puppeteer (HTML → PNG) |
| QR Codes | qrcode library |

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- Docker & Docker Compose (for PostgreSQL)
- PostgreSQL (or use Docker)

### 2. Clone and install

```bash
git clone <repo-url>
cd inviteflow
npm install
```

### 3. Start the database

```bash
docker-compose up -d postgres
```

### 4. Configure environment

```bash
cp .env.example server/.env
# Edit server/.env with your values
```

### 5. Run database migrations and seed

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 6. Start development servers

```bash
npm run dev
# Frontend: http://localhost:5173
# Backend:  http://localhost:5000
```

---

## Default Credentials (after seed)

| Role | Email | Password |
|---|---|---|
| Super Admin | admin@inviteflow.com | admin123 |
| Demo Admin | demo@inviteflow.com | demo123 |

---

## Environment Variables

See `.env.example` for the full list. Key variables:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/inviteflow"
JWT_SECRET="your-secret"
TWILIO_ACCOUNT_SID="ACxxx"
TWILIO_AUTH_TOKEN="xxx"
TWILIO_WHATSAPP_NUMBER="whatsapp:+14155238886"
TWILIO_SMS_NUMBER="+1234567890"
```

> **Without Twilio credentials**, the system runs in mock mode — sends are logged to the console instead.

---

## CSV Import Format

When bulk-importing invitees, use this CSV structure:

```csv
name,phone,email,inviteType,whatsappEnabled,guestName
John Doe,+254700000001,john@example.com,SINGLE,true,
Jane Smith,+254700000002,jane@example.com,DOUBLE,true,James Smith
```

---

## Architecture

```
inviteflow/
├── client/          # React SPA (Vite)
│   └── src/
│       ├── api/     # Axios API client
│       ├── components/
│       ├── hooks/   # useAuth context
│       └── pages/   # Route-level page components
└── server/          # Express API
    ├── src/
    │   ├── controllers/
    │   ├── middleware/  # auth, upload, errorHandler
    │   ├── routes/
    │   └── services/    # qr, card, whatsapp, sms, code
    └── prisma/
        ├── schema.prisma
        └── seed.js
```

## Roles

- **SUPER_ADMIN** — full access: all orgs, templates, users
- **ADMIN** — manages their organization's events and invitees
- **SCANNER** — scoped to one event; can only verify check-ins

## Scanner Access

Create a Scanner user in **Users** and assign an `eventId`. The scanner logs in and sees only the scan interface for that event — no admin features visible.
