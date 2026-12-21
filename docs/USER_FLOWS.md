# User Journeys and Page Map — Atelier Lite

## 1. Browse the store

1. Visitor opens `/`.
2. Homepage presents the Atelier identity and featured products.
3. Visitor selects Shop or a featured product.
4. `/shop` loads the static catalogue.
5. Visitor searches, filters by category, or changes the sort order.
6. Visitor opens a product detail page.

Expected result: browsing works without an account.

## 2. Select a product and build a cart

1. Visitor opens `/products/[slug]`.
2. Visitor reviews the product description and imagery.
3. Visitor chooses an available size and colour.
4. Visitor chooses a quantity within the allowed range.
5. Visitor selects Add to cart.
6. The cart state is saved to `localStorage`.
7. Visitor opens `/cart` and reviews selected variants.
8. Visitor updates a quantity or removes a line.
9. Visitor refreshes the page; the cart is restored.

Expected result: cart contents are browser-local and do not require a signed-in session.

## 3. Sign in and place a demo order

1. Visitor selects Checkout from the cart.
2. If signed out, the application routes the visitor through Clerk sign-in/sign-up and preserves the intended destination where supported.
3. After authentication, visitor arrives at `/checkout`.
4. Checkout displays a final summary of items, selected options, quantities, and USD total.
5. The page explicitly states that this is a demo purchase and no payment is collected.
6. Visitor confirms the demo order.
7. The client sends product identifiers, variants, quantities, and a unique checkout key. It does not send an authoritative total or customer ID.
8. The server verifies the Clerk session, validates the request, looks up prices in the static catalogue, calculates totals, and creates the order and item rows in Appwrite.
9. On successful persistence, the visitor sees an order confirmation page.
10. The cart is cleared only after the server confirms successful order creation.

Expected result: one authenticated customer receives one saved demo order. Failed requests do not clear the cart or show a success state.

## 4. Review order history

1. Customer selects Account or Orders.
2. A signed-out visitor is sent to Clerk authentication.
3. `/account/orders` loads orders filtered by the authenticated Clerk user ID.
4. Customer selects an order.
5. `/account/orders/[orderId]` shows the order and its item snapshots.

Expected result: the customer sees only their own order records. A guessed order ID belonging to another user must not reveal order details.

## 5. Empty and error states

The experience must handle:

- Empty catalogue search results.
- Empty cart.
- Missing product slug.
- Missing size or colour selection.
- Invalid or stale cart entries.
- Sign-in cancellation.
- Empty order history.
- Non-existent order.
- Order that belongs to a different customer.
- Temporary Appwrite or network failure during order creation.
- Duplicate checkout submission.

Errors should be understandable and should not expose stack traces, credentials, database internals, or another customer's data.

## 6. Navigation model

Primary navigation:

- Home
- Shop
- Cart (with item count where appropriate)
- Account / Sign in

Signed-in account navigation:

- Account
- Orders
- Sign out

Keep the navigation concise. Do not introduce navigation items for capabilities that are not part of this release.
