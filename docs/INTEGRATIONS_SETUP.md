# Integrations and Local Setup — Atelier Lite

## 1. Required services

### Clerk

Create a Clerk application for the Atelier development environment. Configure the application for the Next.js App Router and add the local development origin. Use Clerk's current recommended provider and server APIs for the installed SDK version.

Core behavior:

- Sign-up.
- Sign-in.
- Sign-out.
- Session-aware navigation.
- Server-side identity checks for private resources.

### Appwrite

Create an Appwrite project and one TablesDB database (`atelier-orders`). Create the `orders` (including `stripePaymentIntentId`, `paidAt`, `failureMessage`, and unique index `idx_orders_stripe_pi`), `order_items`, and `stripe_events` (`eventId` unique index `idx_stripe_events_event_id`, `eventType`, `orderId`, `processedAt`) tables.

Use the Appwrite Node Server SDK from server-only code. Create an API key with the smallest practical set of permissions for creating, querying, updating, and reading the required rows. Record the endpoint, project ID, database ID, and table IDs in local environment configuration.

### Stripe (Test Mode)

Configure Stripe in **Test Mode** using a Restricted API Key (`rk_test_...`) with PaymentIntents read/write permissions where possible, alongside your publishable key (`pk_test_...`).

For deployed environments (Vercel Preview / Production), create a Stripe Test Mode webhook endpoint pointing to `https://<your-vercel-domain>/api/webhooks/stripe` subscribed to:

- `payment_intent.succeeded`
- `payment_intent.processing`
- `payment_intent.payment_failed`
- `payment_intent.canceled`

Store the resulting signing secret (`whsec_...`) in `STRIPE_WEBHOOK_SECRET`.

### Vercel

Connect the application repository to Vercel after the local build and core user journey pass. Add environment variables separately for Preview and Production environments.

## 2. Environment variables

Create `.env.example` with variable names and safe placeholders only. Keep actual values in `.env.local` and the provider dashboards.

| Variable | Visibility | Purpose |
|---|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Public | Clerk frontend configuration |
| `CLERK_SECRET_KEY` | Server-only | Clerk server integration |
| `APPWRITE_ENDPOINT` | Server-only configuration | Appwrite API endpoint |
| `APPWRITE_PROJECT_ID` | Server-only configuration | Appwrite project identifier |
| `APPWRITE_API_KEY` | Server-only secret | Restricted Appwrite Server SDK key |
| `APPWRITE_DATABASE_ID` | Server-only configuration | TablesDB database identifier |
| `APPWRITE_ORDERS_TABLE_ID` | Server-only configuration | Orders table identifier |
| `APPWRITE_ORDER_ITEMS_TABLE_ID` | Server-only configuration | Order items table identifier |
| `APPWRITE_STRIPE_EVENTS_TABLE_ID` | Server-only configuration | Stripe webhook deduplication table identifier (`stripe_events`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Public | Stripe Test Mode publishable key (`pk_test_...`) for `<PaymentElement />` |
| `STRIPE_SECRET_KEY` | Server-only secret | Stripe Test Mode secret or restricted API key (`rk_test_...` / `sk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Server-only secret | Stripe webhook endpoint signing secret (`whsec_...`) |
| `APP_URL` | Server-only configuration | Canonical application origin when needed |

Only variables that the chosen SDK and implementation actually require should be added. Do not add unused credentials or secrets.

## 3. Local environment procedure

1. Confirm Node.js and pnpm versions against the existing repository configuration.
2. Install dependencies using pnpm.
3. Create a local Clerk development application.
4. Create a development Appwrite project, database, tables, columns, and indexes.
5. Create a restricted Appwrite API key.
6. Copy `.env.example` to `.env.local` and fill the values locally.
7. Confirm `.env.local` is ignored by Git.
8. Start the application using the script that actually exists in `package.json`.
9. Test public browsing, sign-in, and one demo order against the development Appwrite project.

## 4. Provider implementation guidance

- Check the current official provider documentation before writing integration code.
- Verify method names against the installed package version and TypeScript definitions.
- Do not copy obsolete examples from old tutorials.
- Keep all Appwrite server initialization in one server-only module.
- Keep Clerk authentication checks near each protected resource.
- Use Appwrite transactions for the parent order and item rows, verifying the SDK's current API.

## 5. Optional email idea

An order-confirmation email can be considered after the core release using Resend. It is a deferred enhancement, not a requirement for the current implementation. Do not add email dependencies, environment variables, or email UI unless the owner explicitly approves the extension and its cost.
