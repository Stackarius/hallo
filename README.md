# Hallo

Mobile-first digital connectivity marketplace foundation for Nigerian customers. This repository contains a production-oriented modular monolith built with Next.js App Router, TypeScript, Neon PostgreSQL, Drizzle ORM, and Better Auth.

## What this is

A foundation for selling:
- International eSIM packages (data-only and voice/SMS/data where supported)
- Virtual phone numbers (temporary SMS, dedicated, voice/SMS-capable depending on provider)

The platform is designed as a third-party provider aggregator. It does **not** operate a telecom network, issue SIMs independently, or hold customer wallet balances.

## Current status (foundation phase)

Implemented:
- Mobile-first PWA storefront (home, eSIM discovery/catalogue/detail, virtual numbers, search)
- Auth flows (register/login) with Better Auth (email/password)
- Protected customer account area (dashboard, orders, order detail, eSIM/number placeholders, settings, support)
- Role-protected admin shell (dashboard, orders, catalogue, providers, pricing placeholders)
- Drizzle schema for core domain tables + initial SQL migration
- Env validation, DB client, mock catalogue data, basic tests

Not implemented (intentionally):
- Live Bachs payments
- Live provider provisioning / inventory sync
- Real order creation/fulfilment flows
- Wallet balances
- Admin CRUD operations

## Tech stack

- Next.js 16 (App Router) + React 19
- TypeScript (strict)
- Tailwind CSS v4
- shadcn/ui-style primitives + Radix UI
- Lucide React icons
- Neon PostgreSQL (`@neondatabase/serverless`)
- Drizzle ORM + drizzle-kit
- Better Auth (email/password, Drizzle adapter)
- Zod + React Hook Form
- Vitest (basic unit tests)
- pnpm

## Project structure

```text
src/
  app/
    (storefront)/        # Public mobile-first storefront
    (auth)/              # Login/register
    (account)/account/   # Protected customer area
    admin/               # Role-protected admin shell
    api/auth/[...all]/   # Better Auth route handler
    offline/             # PWA offline fallback
  components/
    ui/                  # Reusable UI primitives
    layout/              # Shell/header/footer/SW register
    navigation/          # Bottom nav
    catalogue/           # Catalogue UI (extensible)
  modules/
    auth/ catalogue/ pricing/ orders/ payments/ fulfilment/
    esim/ numbers/ ledger/ notifications/ admin/
  lib/
    auth.ts              # Better Auth server config
    auth-client.ts       # Better Auth client
    db/                  # Drizzle DB client
    env/                 # Zod env validation
    security/ providers/ utils/
  types/
drizzle/
  schema.ts
  migrations/
public/
  icons/
  sw.js
  manifest.webmanifest (generated via app/manifest.ts)
```

## Setup

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill values:

```bash
# PowerShell
Copy-Item .env.example .env.local
```

Required for auth + DB features:
- `DATABASE_URL` (Neon pooled connection string)
- `BETTER_AUTH_SECRET` (long random secret)
- `BETTER_AUTH_URL` (e.g. `http://localhost:3000`)

Optional placeholders (not active yet): `BACHS_*`, `RESEND_API_KEY`, `SENTRY_DSN`.

### 3. Run database migrations

```bash
pnpm db:migrate
```

Useful DB commands:
```bash
pnpm db:generate   # generate SQL migration from schema changes
pnpm db:migrate    # apply migrations
pnpm db:push       # push schema directly (dev only)
pnpm db:studio     # open Drizzle Studio
```

### 4. Start development server

```bash
pnpm dev
```

Open http://localhost:3000.

## Scripts

- `pnpm dev` - start Next dev server
- `pnpm build` - production build
- `pnpm start` - start production server
- `pnpm lint` - ESLint
- `pnpm typecheck` - TypeScript type check
- `pnpm test` - Vitest unit tests
- `pnpm format` / `pnpm format:check` - Prettier

## Authentication & roles

- Better Auth email/password is configured with Drizzle adapter.
- Customer registration is public (`/register`).
- **No public admin registration.** Admin access is role-gated server-side.
- To promote a user to admin (manual, after registration), update the `users.role` value to `admin` in the database.

## Database notes

Initial schema includes:
- Better Auth tables: `users`, `sessions`, `accounts`, `verifications`
- Domain tables: `provider_accounts`, `provider_products`, `product_offers`, `price_quotes`, `orders`, `order_items`, `payments`, `provider_transactions`, `esim_profiles`, `number_rentals`, `number_subscriptions`, `webhook_events`, `ledger_entries`, `refunds`, `jobs`, `audit_logs`

Design choices:
- UUID IDs for domain tables
- Integer minor-unit money fields (`*_minor`) for app calculations
- PostgreSQL numeric for FX rates
- FK constraints and indexes on common lookup paths
- JSONB metadata for provider-specific payloads

## Security notes

- Server-side env validation via Zod (`src/lib/env/server.ts`)
- `.env.local` is gitignored; never commit secrets
- Auth sessions use secure cookie settings (secure in production)
- Account/admin layouts enforce server-side session/role checks
- Service worker does **not** cache `/api`, `/account`, `/admin`, `/checkout`, `/login`, `/register`
- No secrets exposed to client components

## PWA

- Manifest: `src/app/manifest.ts`
- Service worker: `public/sw.js` (minimal static/offline caching only)
- Offline fallback: `/offline`
- Icons: `public/icons/`

## Deployment (Pxxl target)

Pxxl compatibility should be validated in the next phase. Before deployment:
1. Set production env vars (Neon, Better Auth secret/URL, app URL)
2. Run `pnpm build`
3. Run `pnpm db:migrate` against production DB
4. Confirm Node.js runtime support and HTTPS (required for secure cookies/PWA)

## Known limitations

- No live payments (Bachs) or provider API integrations yet
- Storefront uses labeled mock catalogue data
- Order history in account/admin is sample UI data (no real order creation)
- No admin mutation workflows yet
- Service worker is intentionally minimal
- Vitest coverage is basic (utility/catalogue unit tests)

## Next implementation phase

1. Wire Bachs payment initialization/webhook verification (idempotent)
2. Implement provider adapters (eSIM/numbers) with server-only secrets
3. Real order creation, payment state machine, fulfilment jobs, and audit/ledger writes
4. Admin CRUD for products/providers/pricing + role-managed admin users
5. Customer order history from DB and secure eSIM/number delivery views
6. Observability (Sentry), email (Resend), and rate limiting hardening
