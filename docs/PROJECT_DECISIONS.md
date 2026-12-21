# Project Decisions — Atelier Lite

This document records the decisions that define the approved demonstration. Recommendations are not approvals unless listed as confirmed.

## Confirmed decisions

| Area | Decision |
|---|---|
| Product name | Atelier |
| Demonstration scope name | Atelier Lite |
| Product type | Fictional single-brand fashion storefront |
| Visual direction | Contemporary fashion with minimal-luxury styling |
| Initial currency | USD |
| Currency storage | Store explicit currency code and integer minor-unit amounts |
| Framework | Next.js App Router |
| Language | TypeScript |
| UI stack | Tailwind CSS and shadcn/ui |
| Identity | Clerk basic authentication |
| Database | Appwrite TablesDB |
| Catalogue source | Static TypeScript data |
| Cart persistence | Browser `localStorage` |
| Order persistence | Appwrite `orders` and `order_items` tables |
| Checkout | Simulated; no payment collected |
| Server API | Next.js Route Handlers and small service layer |
| Validation | Zod |
| Package manager | pnpm |
| Deployment | Vercel |
| Total agent project budget | USD 100 maximum |

## Deferred

- Resend order-confirmation email. Consider only after the core application passes acceptance and the owner approves the extra work and cost.
- Additional commerce capabilities not required for the demonstration.

## Decision rule

If an implementation task requires a decision not covered here or elsewhere in the approved documentation, the agent must choose a reversible, low-complexity default only for cosmetic details. For changes to data ownership, authentication, persistence, checkout behavior, external services, cost, or product scope, ask the project owner before proceeding.
