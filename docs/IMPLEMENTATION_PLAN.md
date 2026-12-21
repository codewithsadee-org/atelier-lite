# Implementation Plan — Atelier Lite

## 1. Delivery approach

Build the application in small, verifiable milestones. Each milestone should end with a working state and a short report. Do not ask the coding agent to implement every feature in one prompt.

The human owner reviews architecture, visual direction, provider setup, security-sensitive work, and spend at milestone boundaries.

## 2. Milestones

### Milestone 0 — Repository reconnaissance

Tasks:
- Inspect repository, Git state, package scripts, dependencies, existing pages, and styling conventions.
- Map the existing implementation against this documentation.
- Identify missing credentials or provider setup.
- Propose the smallest implementation sequence.

Exit criteria:
- Baseline report lists existing work, gaps, risks, scripts, and likely dependency changes.
- No source files are changed before the baseline and plan are presented.

### Milestone 1 — Application foundation and visual shell

Tasks:
- Confirm Next.js App Router and TypeScript configuration.
- Configure Tailwind CSS and the existing shadcn/ui setup if needed.
- Establish the visual tokens, font pairing, site header, footer, and responsive layout.
- Add the homepage shell.

Exit criteria:
- Application starts and builds.
- Homepage is responsive and aligned with `docs/DESIGN_GUIDELINES.md`.

### Milestone 2 — Static catalogue and product pages

Tasks:
- Create the typed product catalogue and local image assets.
- Build product cards and product grid.
- Implement search, category filtering, and sorting.
- Build product detail pages and variant selection.

Exit criteria:
- Catalogue and product pages work with the static dataset.
- Invalid slugs and missing variants have useful states.

### Milestone 3 — Browser cart

Tasks:
- Implement cart state and `localStorage` persistence.
- Add, update, and remove variant-specific cart lines.
- Build cart summary and empty state.
- Validate stored data during rehydration.

Exit criteria:
- Cart survives a refresh.
- Variant choices remain distinct.
- Malformed local storage does not crash the application.

### Milestone 4 — Clerk authentication

Tasks:
- Configure Clerk provider and current Next.js middleware/proxy convention.
- Add sign-in, sign-up, sign-out, and account navigation.
- Protect checkout and order pages at the server resource boundary.

Exit criteria:
- Public browsing works while signed out.
- Customer can sign up, sign in, and sign out.
- Private pages redirect or return the appropriate unauthenticated response.

### Milestone 5 — Appwrite order persistence

Tasks:
- Configure Appwrite server client and environment variables.
- Create/verify `orders` and `order_items` tables and indexes.
- Implement Zod order validation.
- Implement server-side product/variant resolution and total calculation.
- Implement idempotent transactional order creation.
- Implement order list and order detail queries with ownership checks.

Exit criteria:
- One authenticated customer can create a demo order.
- The order and item rows appear in Appwrite.
- Repeated submission does not create duplicate orders.
- Customers cannot read another customer's order.

### Milestone 6 — Checkout and customer order experience

Tasks:
- Build checkout review and demo disclosure.
- Connect checkout to the order API.
- Build confirmation page.
- Clear the cart only after confirmed order persistence.
- Build account order history and order detail pages.

Exit criteria:
- Full customer journey works from product selection to order history.
- Failure states are visible and do not falsely report success.

### Milestone 7 — Verification and deployment

Tasks:
- Run formatting, lint, type-check, unit/integration tests, and production build where scripts exist.
- Run browser verification for the main customer journey.
- Review security, accessibility, responsive layouts, and console errors.
- Configure Vercel Preview/Production environment variables.
- Deploy and verify the production URL.

Exit criteria:
- `docs/TESTING_ACCEPTANCE.md` is satisfied.
- Deployment works with production Clerk and Appwrite configuration.
- Final report includes checks, known limitations, and actual Devin usage.

## 3. Agent task sizing

Use one task per milestone sub-feature. Each task should name:

- Goal.
- Relevant documentation.
- Files/modules likely to change.
- Acceptance criteria.
- Commands or browser checks to run.
- Dependencies and expected cost impact.

Do not run parallel agents on shared files. Parallelize only independent work such as a visual review and isolated test review, and have the Lead reconcile findings.

## 4. Human review checkpoints

Pause for owner review after:

1. Repository reconnaissance and implementation plan.
2. Initial visual direction and homepage shell.
3. Clerk setup and protected route behavior.
4. First successful Appwrite order write and ownership test.
5. Production deployment readiness.

The owner must supply provider credentials through secure environment configuration, not in prompts or committed files.

## 5. Scope control

If a proposed task adds new services, database tables, roles, account features, or business rules not described in the approved requirements, stop and request approval. Prefer removing unnecessary complexity over expanding the project.
