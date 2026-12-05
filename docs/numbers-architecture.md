# Virtual numbers architecture

This document covers the service-specific SMS activation and private number rental
vertical: what existed before, how it is structured now, and what is still required to
go live with a real provider.

## Audit summary (before this work)

- The storefront number pages were driven entirely by `src/lib/mock/catalogue.ts`
  (four hardcoded products). Checkout pages stated that payments were disabled and
  never created an order.
- Account/admin order history used `src/lib/mock/orders.ts`; the admin provider page was
  a placeholder.
- There was no provider abstraction, no Bachs client, no order creation, no fulfilment,
  and no wallet. `product_offers` and `number_rentals` tables existed but were unused.
- The only real number code was the demo inbox fallback (`src/lib/mock/inbox.ts`).

## Provider abstraction

`src/modules/numbers/provider/` defines a `NumberProvider` interface shared by every
provider:

- Capability discovery: `getCapabilities`, `getServices`, `getCountries`,
  `getAvailableProducts`.
- Activations: `createActivation`, `getActivationStatus`, `getMessages`,
  `cancelActivation`.
- Rentals: `rentNumber`, `getRentalStatus`, `renewRental`, `releaseNumber`.

Selection happens only on the server in `registry.ts`:

| Environment | `NUMBER_PROVIDER`              | Result                                       |
| ----------- | ------------------------------ | -------------------------------------------- |
| any         | `sandbox`                      | Simulated provider (`SandboxNumberProvider`) |
| any         | `live` with base URL + API key | Live adapter slot (see gaps)                 |
| any         | `live` without credentials     | `NotConfiguredNumberProvider`                |
| any         | `not_configured`               | `NotConfiguredNumberProvider`                |
| unset       | development/test               | Sandbox                                      |
| unset       | production                     | Unconfigured                                 |

`NotConfiguredNumberProvider` exposes empty inventory and throws for every mutation.
It never fabricates numbers or prices.

The sandbox provider (`sandbox.ts`) is deliberately deterministic and visibly labeled:

- Services: WhatsApp, Telegram, Instagram, Facebook, TikTok, Google.
- Countries: US, GB, CA, NG, DE, FR; incoming voice only for US/GB/CA.
- Activation window: 20 minutes; rentals: 7 or 30 days.
- Stable phone numbers and six-digit OTPs, with an optional `otpDelayMs` to test delayed
  delivery. It supports cancellation, expiry, renewal, and release.
- It is never selected by default in production.

## Catalogue

`catalogue-core.ts` is pure and testable; it aggregates provider offers into services,
countries, and offers and sorts by price. `catalogue.ts` resolves the configured
provider on the server. No browser code receives provider credentials, and no inventory
is hardcoded.

## Order lifecycle

Orders move `pending_payment -> paid -> provisioning -> active|fulfilled`. Failures move
to `failed` and create a pending refund record. Fulfilment events are written to
`order_fulfilment_events`; provider calls to `provider_transactions`; state changes to
`audit_logs`.

Key rules:

- An order is created before payment; the browser never sets the price. Totals are
  recalculated on the server from the provider offer.
- Payment verification (`markOrderPaid`) is separate from provisioning
  (`fulfilNumberOrder`). A successful payment never implies successful fulfilment.
- Duplicate requests are collapsed with unique idempotency keys on orders, activations,
  rentals, and payments.
- The Neon HTTP driver has no interactive transactions, so idempotency is enforced with
  unique constraints, `onConflictDoNothing`, and cleanup rather than long transactions.

## Payments

`src/modules/payments/` defines `PaymentProvider` with `createIntent` and `verify`.

- `PAYMENTS_MODE=sandbox` uses a simulated provider: `POST /api/orders/:id/sandbox-pay`
  captures a `sbx_<orderId>` reference and then runs fulfilment.
- `PAYMENTS_MODE=bachs` maps to a stub that throws `not_configured`. The Bachs checkout
  and verification endpoints were not present in this repository, and inventing them
  would be unsafe.
- `PAYMENTS_MODE=disabled` blocks payment attempts.

## Messaging and webhooks

`POST /api/webhooks/numbers` accepts provider events. When `NUMBER_WEBHOOK_SECRET` is
set, an HMAC-SHA256 `sha256=...` signature is required; in production a missing secret
fails closed. Events are deduplicated in `webhook_events`, matched to activations or
rentals by provider reference or phone number, and OTPs are extracted (with a fallback
regex). Messages are stored in `inbound_messages`, scoped to the owning user.

The account dashboard polls `/api/account/numbers`, which syncs active activations with
the provider before returning serialized data.

## API endpoints

- `GET /api/numbers/catalogue`
- `POST /api/numbers/activations`
- `GET /api/numbers/activations/:id`
- `GET /api/numbers/activations/:id/messages`
- `POST /api/numbers/activations/:id/cancel`
- `POST /api/numbers/rentals`
- `POST /api/numbers/rentals/:id/renew`
- `POST /api/numbers/rentals/:id/release`
- `GET /api/account/numbers`
- `GET /api/orders/:id`
- `POST /api/orders/:id/verify-payment`
- `POST /api/orders/:id/sandbox-pay`

Activation and rental creation are rate limited per user and client (8 and 6 per minute
respectively). The limiter is in-memory and therefore per instance.

## Environment variables

| Variable                                | Purpose                                |
| --------------------------------------- | -------------------------------------- |
| `NUMBER_PROVIDER`                       | `sandbox`, `live`, or `not_configured` |
| `NUMBER_PROVIDER_BASE_URL`              | Live provider base URL (server only)   |
| `NUMBER_PROVIDER_API_KEY`               | Live provider API key (server only)    |
| `NUMBER_WEBHOOK_SECRET`                 | HMAC secret for provider callbacks     |
| `PAYMENTS_MODE`                         | `sandbox`, `bachs`, or `disabled`      |
| `BACHS_API_KEY`, `BACHS_WEBHOOK_SECRET` | Bachs credentials (adapter pending)    |

## Enabling a live provider

1. Obtain the real provider API contract (activation, rental, status, messages,
   cancellation, renewal, release, and webhook format).
2. Implement a `NumberProvider` adapter with server-only credentials, mapped statuses,
   and signed webhook parsing.
3. Register it in `src/modules/numbers/provider/registry.ts` for `mode === "live"`.
4. Seed `provider_accounts`, `provider_products`, `number_services`, and
   `provider_service_mappings` from the provider, or persist provider offers during
   catalogue sync.
5. Set `NUMBER_PROVIDER=live`, `NUMBER_PROVIDER_BASE_URL`, `NUMBER_PROVIDER_API_KEY`, and
   `NUMBER_WEBHOOK_SECRET` in the deployment environment.
6. Verify sandbox and live flows with the tests plus a real low-value purchase.

## Known gaps and limitations

- No live number provider adapter or credentials; live inventory is intentionally empty.
- No Bachs implementation: checkout and verification endpoints are unverified in this
  repository, so `PAYMENTS_MODE=bachs` fails closed.
- `verify-payment` trusts the order's stored reference; the sandbox path is safe, but a
  live adapter should also compare the provider-reported amount/currency to the order.
- Rate limiting is in-memory, not distributed.
- Admin order history and eSIM catalogue remain sample data; admin provider/catalogue
  pages now read the real number provider but are read-only.
- Platform acceptance of virtual numbers is not guaranteed and is disclosed in the UI.
