# Authentication and Security — Atelier Lite

## 1. Identity model

Clerk is the sole identity provider. It handles account creation, sign-in, sign-out, and session management. Appwrite is used for application data and does not maintain a second customer password or identity system.

The authenticated customer's Clerk user ID is stored in each order as `clerkUserId`.

## 2. Public and protected resources

Public:

- Homepage.
- Product catalogue and product detail pages.
- Cart page.
- Sign-in and sign-up pages.

Authenticated:

- Checkout page and order creation operation.
- Account landing page.
- Order history and order detail pages.

A Clerk middleware/proxy integration may support routing and session handling, but it is not the sole security boundary. Every private page, Route Handler, or Server Action that reads or changes customer data must verify authentication at the resource boundary.

Use the current Clerk Next.js App Router `auth()` API and current middleware/proxy file convention for the installed Next.js version. Verify exact syntax in official documentation before coding.

## 3. Customer ownership

- Obtain the customer ID from the verified Clerk session on the server.
- Never accept `clerkUserId` from request JSON, query parameters, or route parameters.
- Include the authenticated user ID in every order-history query.
- Before returning order details, verify the stored order owner matches the current user.
- Return a not-found response for both missing and non-owned order IDs.
- Do not rely on client-side route hiding or navigation state for privacy.

## 4. Appwrite credential handling

- Use the Appwrite Node Server SDK only in server-only modules.
- Keep `APPWRITE_API_KEY` in server environment variables.
- Create an API key with only the permissions needed for the order tables and operations.
- Do not initialize the server SDK in a Client Component or any module imported by the browser bundle.
- Do not expose API keys through `NEXT_PUBLIC_` variables.
- Do not send the API key to the browser, logs, screenshots, or agent prompts.
- Keep database and table identifiers in server configuration.

Because server API-key access is privileged, application code must enforce customer ownership before returning records. Do not assume Appwrite table permissions replace Clerk checks in the application service.

## 5. Input validation and pricing

- Validate JSON with Zod before business logic.
- Enforce a small maximum number of cart lines and quantity per line.
- Check every product ID and variant against the static catalogue.
- Calculate every unit price and total on the server.
- Use integer minor units for money.
- Ignore any client-supplied product name, image, price, subtotal, total, or customer ID.
- Reject unsupported variants and invalid quantities.
- Generate order IDs/order numbers on the server.

## 6. Browser storage

Treat `localStorage` as untrusted user-controlled data.

- Store only product ID, size, colour, and quantity.
- Parse defensively and validate before rendering or checkout.
- Never store session tokens, API keys, customer profile records, or order history in cart storage.
- Do not assume local cart contents are valid when submitted to the server.

## 7. Privacy and data minimization

The demo needs only the Clerk user ID and order information required for order history. Do not collect payment details, shipping addresses, date of birth, or unrelated personal information.

Use purchase-time item snapshots so an order remains understandable if the static catalogue later changes.

## 8. Error handling and logging

- Show users a safe, actionable error message.
- Keep provider response details and stack traces in server logs only when useful for diagnosis.
- Never log secrets or complete session tokens.
- Avoid logging unnecessary personal data.
- A failed Appwrite write must not be represented as a successful order.

## 9. Security verification checklist

- [ ] Anonymous order creation is rejected.
- [ ] Anonymous order history access is rejected.
- [ ] The request cannot choose the customer ID.
- [ ] A customer cannot read another customer's order by guessing its ID.
- [ ] A browser cannot change the authoritative product price.
- [ ] Invalid variants and quantities are rejected.
- [ ] Appwrite credentials are absent from client bundles.
- [ ] API errors do not disclose secrets or internal implementation details.
