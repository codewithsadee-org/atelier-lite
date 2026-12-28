# Atelier Lite

> A focused, full-stack fashion-store demonstration built with an agentic coding workflow.

## Project at a glance

**Atelier** is a fictional, single-brand fashion storefront. Its visual direction is contemporary fashion with minimal-luxury styling. **Atelier Lite** is the intentionally small demonstration release: visitors browse a curated catalogue, choose product variants, maintain a browser-persisted cart, sign in with Clerk, place a simulated order, and review their own order history.

The primary purpose is to demonstrate how an AI coding agent can work through a realistic software project: inspect a repository, understand requirements, plan, implement, integrate services, run tests, diagnose failures, and prepare a deployment. The application is a demo, not a live retail business.

## Confirmed technical decisions

| Area | Decision |
|---|---|
| Product | Atelier, a fictional single-brand fashion store |
| Release scope | Atelier Lite |
| Visual direction | Contemporary fashion; minimal luxury |
| Initial currency | USD; store currency explicitly with each order |
| Framework | Next.js App Router |
| Language | TypeScript with strict checking |
| Styling | Tailwind CSS and shadcn/ui |
| Authentication | Clerk: sign-up, sign-in, sign-out, session-aware account pages |
| Payments | Stripe Test Mode: Custom Payment Element (`@stripe/react-stripe-js`) + PaymentIntents + signed webhooks |
| Data persistence | Appwrite TablesDB (`orders`, `order_items`, `stripe_events`) |
| Appwrite access | Node Server SDK from server-only modules |
| Catalogue | Static, typed TypeScript data |
| Cart | Browser `localStorage` |
| Server interface | Next.js Route Handlers and a small service layer |
| Validation | Zod |
| Package manager | pnpm |
| Deployment | Vercel |
| Devin AI budget | USD 100 maximum, including any new subscription and metered agent usage |

Do not silently replace these decisions. Any material change requires the project owner’s approval.

## Customer experience

1. Discover the brand and featured products on the homepage.
2. Browse, search, filter, and sort the catalogue.
3. Open a product and select an available size and colour.
4. Add the selected variant to the cart.
5. Refresh the page and confirm that the cart remains available in the same browser.
6. Continue to checkout and authenticate with Clerk when necessary.
7. Review the cart and enter test payment details via Stripe's inline `<PaymentElement />`.
8. `POST /api/checkout/payment-intent` validates the requested products and variants, recalculates the USD total on the server, creates/reuses an idempotent `pending_payment` order in Appwrite, and returns a Stripe `PaymentIntent` `clientSecret`.
9. `POST /api/webhooks/stripe` verifies the raw-body Stripe signature, deduplicates events in `stripe_events`, verifies amount/currency, and transitions order status (`paid`, `processing`, `payment_failed`, `cancelled`).
10. View server-verified confirmation at `/checkout/success/[orderId]` (clearing purchased cart lines only once `paid`) and review customer-scoped history at `/account/orders`.

**Payments run in Stripe Test Mode by default.** Never commit real or live API keys.

## Scope

### Included in the first release

- Responsive fashion homepage.
- Curated product catalogue with local/static product imagery.
- Product detail pages and variant selection.
- Basic catalogue search, category filters, and sorting.
- Cart persisted in the current browser using `localStorage`.
- Clerk sign-up, sign-in, sign-out, and protected account/checkout pages.
- Simulated checkout with server-side validation and price calculation.
- Appwrite TablesDB persistence for orders and order items.
- Order confirmation, customer order list, and order detail pages.
- Core automated tests, browser verification, and Vercel deployment.

### Deferred ideas

A single order-confirmation email through Resend may be considered after the core acceptance criteria pass. It is not part of the initial implementation and must not delay the core build or increase the approved budget without owner approval.

## Documentation map

| File | Purpose |
|---|---|
| [`AGENTS.md`](AGENTS.md) | Operating instructions for Devin and other coding agents |
| [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md) | Product purpose, audience, outcomes, and scope |
| [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md) | Functional and quality requirements |
| [`docs/USER_FLOWS.md`](docs/USER_FLOWS.md) | Expected customer journeys and page map |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Application boundaries and request flow |
| [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) | Appwrite TablesDB tables, columns, and indexes |
| [`docs/API_CONTRACTS.md`](docs/API_CONTRACTS.md) | Order API request and response contracts |
| [`docs/AUTHENTICATION_SECURITY.md`](docs/AUTHENTICATION_SECURITY.md) | Clerk integration, ownership checks, and secret handling |
| [`docs/DESIGN_GUIDELINES.md`](docs/DESIGN_GUIDELINES.md) | Visual direction, components, and accessibility |
| [`docs/INTEGRATIONS_SETUP.md`](docs/INTEGRATIONS_SETUP.md) | Clerk, Appwrite, local setup, and environment variables |
| [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) | Small, reviewable agent tasks and milestones |
| [`docs/TESTING_ACCEPTANCE.md`](docs/TESTING_ACCEPTANCE.md) | Test coverage and definition of done |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | Vercel setup and release checklist |
| [`docs/COST_GUARDRAILS.md`](docs/COST_GUARDRAILS.md) | USD 100 spending limit and usage controls |
| [`docs/PROJECT_DECISIONS.md`](docs/PROJECT_DECISIONS.md) | Approved decisions and deferred choices |

## Start here

1. Read [`AGENTS.md`](AGENTS.md).
2. Read this README and [`docs/PROJECT_BRIEF.md`](docs/PROJECT_BRIEF.md).
3. Read the documents relevant to the next task.
4. Inspect the actual repository before changing files. Existing code and configuration are evidence; do not assume the project is empty.
5. Follow [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) and [`docs/COST_GUARDRAILS.md`](docs/COST_GUARDRAILS.md).

## Local setup overview

The exact Node.js and package versions must be taken from the actual repository and current provider documentation. Use pnpm.

```bash
pnpm install
cp .env.example .env.local
# Add Clerk and Appwrite development values to .env.local.
pnpm dev
```

Do not assume a script exists before checking `package.json`. Never commit `.env.local` or real credentials.

## Current implementation status

All core milestones (visual foundation, static catalogue, local cart, Clerk auth, Appwrite TablesDB order persistence, editorial UI motion/skeletons, and Stripe Test Mode Payment Element + verified webhook integration) are implemented and verified with automated checks (`pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`). See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for Vercel deployment and Stripe webhook setup.

## Official technical references

- [Next.js App Router](https://nextjs.org/docs/app)
- [Clerk for Next.js](https://clerk.com/docs/nextjs/overview)
- [Clerk `auth()` for the App Router](https://clerk.com/docs/nextjs/reference/app-router/auth)
- [Clerk: protect content and resources](https://clerk.com/docs/nextjs/guides/secure/protect-content)
- [Appwrite TablesDB](https://appwrite.io/docs/products/databases/tablesdb)
- [Appwrite TablesDB rows](https://appwrite.io/docs/products/databases/tablesdb/rows)
- [Appwrite TablesDB transactions](https://appwrite.io/docs/products/databases/tablesdb/transactions)
- [Appwrite Node Server SDK reference](https://appwrite.io/docs/references/cloud/server-nodejs/tablesDB)
- [Vercel deployments](https://vercel.com/docs/deployments)
