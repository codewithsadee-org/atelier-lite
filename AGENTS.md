# Agent Instructions — Atelier Lite

These instructions apply to Devin Fusion and any other coding agent working in this repository.

## 1. Mission

Build the approved Atelier Lite demonstration described in `README.md` and `docs/`. The purpose is to demonstrate a complete, understandable agentic software-development workflow—not to create a production retail platform.

The human project owner controls scope, design approval, provider accounts, spending, and final acceptance. The agent investigates, proposes, implements approved work, verifies it, and reports evidence.

## 2. Read before changing code

Before implementation:

1. Inspect the repository tree, `package.json`, lockfile, TypeScript configuration, Next.js configuration, existing source, and current Git state.
2. Identify what is already implemented and what is missing. Do not overwrite working code just because the docs describe a target state.
3. Read `README.md`, `docs/PROJECT_BRIEF.md`, `docs/REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, and the task-specific documents.
4. Present a short implementation plan with affected files, verification steps, risks, and expected cost impact.
5. Start with one bounded task. Do not attempt the full application in one large operation.

## 3. Approved stack

- Next.js App Router.
- TypeScript with strict checking.
- Tailwind CSS and shadcn/ui.
- Clerk for identity and sessions.
- Appwrite TablesDB for order persistence.
- Appwrite Node Server SDK in server-only modules.
- Static typed TypeScript catalogue data.
- Browser `localStorage` for the cart.
- Next.js Route Handlers and a small server-side service layer.
- Zod for untrusted input validation.
- pnpm for package management.
- Vercel for deployment.

Use existing compatible versions when the repository already has them. When a dependency is missing, choose a compatible stable version after checking the current official documentation. Do not upgrade unrelated dependencies.

## 4. Product boundaries

The core customer journey is browse → select variant → cart → Clerk sign-in → simulated checkout → saved order → order history.

The catalogue is static and read-only. The cart is browser-local. Only order and order-item records are persisted in Appwrite. The initial currency is USD. Order amounts use integer minor units.

Checkout is explicitly simulated. Do not collect card details or describe an order as paid. Do not create fulfilment, shipping, tax, stock, promotion, staff, or management features. The deferred email idea is not part of the initial build.

## 5. Security requirements

- Clerk is the only identity provider.
- Protect each private page, Route Handler, and Server Action at the resource boundary using Clerk server-side authentication.
- Middleware/proxy routing is not a substitute for authorization checks in the code that reads or writes customer data.
- Derive `clerkUserId` from the verified Clerk session. Never accept a user ID from the browser as proof of identity.
- Every order read must be scoped to the authenticated customer. Verify ownership before returning an order or its items.
- Appwrite credentials and the Appwrite Server SDK must remain server-only.
- Use an Appwrite API key limited to the capabilities required by the application.
- Do not expose secrets in client bundles, logs, screenshots, test fixtures, prompts, or source control.
- Recalculate prices from the trusted static catalogue on the server. Never trust browser-supplied prices or totals.
- Validate product IDs, variant choices, quantities, and request sizes with Zod.

See `docs/AUTHENTICATION_SECURITY.md` and `docs/DATA_MODEL.md`.

## 6. Engineering practices

- Prefer Server Components by default. Add Client Components only for browser interaction or local state.
- Keep Route Handlers thin. Put validation, pricing, and order persistence in small server-side modules.
- Keep database access in a dedicated server-only Appwrite module.
- Use clear feature-oriented names and avoid abstraction without a current use case.
- Reuse existing components and conventions where they are sound.
- Do not add a dependency for a problem that can be solved with existing platform capabilities and a small amount of code.
- Do not invent scripts. Check `package.json` before running a command.
- Keep product prices in integer cents and format them for display at the UI boundary.
- Keep order item names, variant choices, and unit prices as purchase-time snapshots.
- Make order creation idempotent so repeated confirmation attempts do not create duplicate demo orders.

## 7. Devin Fusion task protocol

For each task:

1. State the task objective and acceptance criteria.
2. Inspect relevant files before editing.
3. Make the smallest complete change.
4. Run the narrowest useful checks, then broader checks when appropriate.
5. Review the diff for scope creep, security, dead code, and accidental formatting churn.
6. Report changed files, commands run, results, known gaps, and actual agent usage visible in Devin.
7. Stop at the phase boundary for owner review when the plan requires it.

Delegate only work with clear inputs and outputs. Keep the Lead responsible for architecture, shared contracts, and integration review. Do not delegate two agents to edit the same files simultaneously.

## 8. Spending controls

The all-in project cap is **USD 100**. Follow `docs/COST_GUARDRAILS.md` exactly.

- Check the actual subscription allowance, Fusion model pairing, and live usage rates before starting.
- Do not treat estimates or public benchmarks as a guaranteed invoice.
- Use bounded prompts and task-sized context.
- Check actual spend after each milestone.
- Preserve the contingency reserve.
- Stop before exceeding the approved threshold. Do not continue automatically when the remaining budget is uncertain.

## 9. Definition of completion

The project is complete only when the acceptance criteria in `docs/TESTING_ACCEPTANCE.md` pass, the deployed application is usable, the repository builds cleanly, the customer order journey is verified, and the agent reports remaining limitations honestly.

A visual mockup or frontend-only checkout is not evidence that order persistence works. Verify the full Clerk → Next.js server → Appwrite flow.
