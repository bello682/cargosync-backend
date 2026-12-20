# Cargosync Logistics — Backend API

Express + MongoDB (Mongoose) API for the Cargosync Logistics platform: shipment tracking and
self-service booking, freight quote requests (with an instant price estimator), contact messages,
fleet (vehicles/drivers) management, warehouse inventory, invoicing with PDF generation, waybill
PDF/QR labels, and email notifications — behind a JWT-protected admin API plus a separate
JWT-protected customer API.

## Stack
- Node.js / Express
- MongoDB via Mongoose
- JWT auth (bcrypt-hashed passwords) — separate scopes for admin and customer tokens
- pdfkit + qrcode for waybills and invoice PDFs
- nodemailer for transactional emails (optional — works fine without it)
- helmet, morgan, express-rate-limit for production hardening

## Setup

```bash
npm install
cp .env.example .env   # fill in your real values
```

Required env vars (see `.env.example`):
- `MONGODB_URL` — your MongoDB Atlas connection string
- `JWT_SECRET` — a long random string
- `CLIENT_URL` — your deployed frontend URL (for CORS)
- `SMTP_*` — optional, enables quote-confirmation and shipment-status emails
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — used once by the seed script

Create your first admin account:

```bash
npm run seed
```

Run locally:

```bash
npm run dev
```

## Deploying on Render
1. New Web Service → connect this repo.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add all the env vars above in the Render dashboard.
5. After the first deploy, run `npm run seed` once (Render Shell) to create the admin account.

## Feature modules & API overview

**Public**
- `GET /health`
- `GET /api/shipments/track/:trackingNumber` — public tracking lookup
- `POST /api/quotes/estimate` — instant, non-binding price estimate
- `POST /api/quotes` — submit a full quote request (sends a confirmation email if SMTP is set)
- `POST /api/contact` — contact / careers inquiry form
- `POST /api/auth/login` — admin login
- `POST /api/customers/register`, `POST /api/customers/login` — customer accounts

**Customer portal** (`Authorization: Bearer <customer token>`)
- `GET /api/customers/me`
- `GET /api/customers/shipments` — my shipment history
- `POST /api/customers/shipments` — self-service booking

**Admin** (`Authorization: Bearer <admin token>`)
- Shipments: `GET/POST /api/shipments`, `PATCH /:id/status`, `PATCH /:id/assign-fleet`,
  `GET /:id/waybill` (PDF label with QR code), `DELETE /:id`
- Quotes: `GET /api/quotes`, `PATCH /:id/status`, `DELETE /:id`
- Messages: `GET /api/contact`, `PATCH /:id/status`, `DELETE /:id`
- Fleet: `GET/POST /api/fleet/vehicles`, `PATCH/DELETE /api/fleet/vehicles/:id`,
  `GET/POST /api/fleet/drivers`, `PATCH/DELETE /api/fleet/drivers/:id`
- Warehouses: `GET/POST /api/warehouses`, `DELETE /:id`,
  `GET /api/warehouses/items/all`, `POST /api/warehouses/items`, `PATCH/DELETE /api/warehouses/items/:id`
- Invoices: `GET/POST /api/invoices`, `PATCH /:id/status`, `GET /:id/pdf`, `DELETE /:id`
- Analytics: `GET /api/stats` (totals + shipments-by-status + quotes-by-month, for dashboard charts)

## What's intentionally not included

Live GPS hardware tracking, real carrier-API integrations (FedEx/UPS/DHL rate APIs), SMS
notifications, and a real payment gateway (Stripe/PayPal) all need third-party accounts and keys
that only you can provide. The code is structured so each of these drops in cleanly:
- Payments: add a `stripe` call inside `invoiceController.js` before/after status updates.
- SMS: add a Twilio call alongside `utils/mailer.js`.
- Carrier rates: replace the flat-rate formula in `quoteController.js#estimateQuote`.

## Note on data collected

The careers inquiry (via `/api/contact`) only collects name, email, a role of interest, and a
free-text message — no resume upload, no SSN, bank account, or ID documents. That subsystem from
an earlier prototype has been removed entirely.
