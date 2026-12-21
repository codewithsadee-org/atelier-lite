# Project Brief — Atelier Lite

## 1. Product concept

Atelier is a fictional single-brand fashion store with a contemporary fashion identity and minimal-luxury styling. Atelier Lite is a deliberately compact full-stack demonstration of that concept.

The application should feel like a credible boutique storefront while remaining small enough to build, understand, test, and deploy within a constrained agent budget.

## 2. Primary purpose

The main deliverable is both the working application and a clear demonstration of agentic coding. The project should let a YouTube audience observe an AI coding agent:

- Inspect an existing codebase and its constraints.
- Translate product requirements into an implementation plan.
- Build a coherent frontend from shared design direction.
- Integrate identity and a managed data service.
- Implement a complete customer journey.
- Run tests, detect defects, and correct them.
- Prepare and verify a deployed result.

The project should reveal the value of good instructions, bounded tasks, human review, and verification. It should not hide all engineering decisions behind one enormous prompt.

## 3. Target users

### Store visitor

A visitor who wants to explore a small curated fashion collection, inspect product options, and add products to a cart.

### Signed-in customer

A visitor authenticated through Clerk who can complete a simulated purchase and review orders created by their own account.

### Project owner / video creator

The person directing the agent, reviewing decisions, controlling spending, and demonstrating the development process to the audience.

There is no separate staff or administrator persona in this release.

## 4. Demonstration outcomes

The finished demo should make these capabilities visible:

1. A polished responsive storefront, not a generic dashboard.
2. Meaningful product interactions and variant validation.
3. A cart that survives page refreshes in the same browser.
4. Real sign-up/sign-in and protected routes through Clerk.
5. A server-controlled order creation flow.
6. Persistent order and item records in Appwrite TablesDB.
7. Customer-specific order history and order detail.
8. Automated checks and a working Vercel deployment.

## 5. Success measures

- A new visitor can browse the catalogue without signing in.
- A visitor can select a valid product variant and maintain a cart across refreshes.
- An unauthenticated visitor is directed to Clerk authentication before checkout.
- A signed-in customer can submit a demo order without entering payment details.
- The server calculates the total from trusted catalogue data.
- The order and its item snapshots are persisted together in Appwrite.
- A customer can see their own orders and cannot access another customer's order.
- The key journey works in a deployed environment.
- The implementation remains inside the USD 100 all-in agent project budget.

## 6. Scope boundary

The first release is a demonstration storefront with a simulated purchase. It is not a live commerce operation. Product data is curated in code; the customer cart stays in the browser; only order records are stored in Appwrite.

The first release does not implement real money collection, fulfilment, shipping, tax, stock management, a management console, or customer data synchronization beyond what the signed-in customer journey requires.

## 7. Delivery principle

Choose the smallest implementation that proves each required capability. Prefer clear code and visible evidence over speculative extensibility. A feature is not justified merely because it could exist in a larger commerce platform.
