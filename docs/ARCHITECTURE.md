# Technical Architecture — Atelier Lite

## 1. Architecture style

Use a small Next.js modular monolith. The Next.js application owns page rendering, request validation, business rules, and calls to external services. Clerk owns authentication. Appwrite TablesDB stores order data. The product catalogue is static TypeScript data, and the cart is browser-local.

Do not create a separately deployed backend. Keep boundaries clear without introducing unnecessary service layers.

## 2. High-level structure

```text
Browser
  ├─ Public storefront and product pages
  ├─ Cart state in localStorage
  └─ Clerk sign-in/session UI
        │
        ▼
Next.js App Router
  ├─ Server Components (pages and data reads)
  ├─ Client Components (catalogue controls and cart)
  ├─ Route Handlers (/api/orders)
  └─ Server-side services
       ├─ Clerk session verification
       ├─ Zod request validation
       ├─ Product catalogue and price calculation
       └─ Order creation / order queries
              │
              ▼
       Appwrite TablesDB
         ├─ orders
         └─ order_items
```

## 3. Application responsibilities

### Presentation layer

- Server Components render pages and customer-specific server data.
- Client Components handle local interactions such as search controls, option selection, cart mutations, and `localStorage` synchronization.
- Shared components provide consistent layout, typography, controls, and feedback.

### Catalogue module

- Exports a typed, read-only collection of products.
- Provides helpers to find products by ID/slug and validate available options.
- Provides trusted prices to the server order service.
- Does not perform database reads or writes.

### Cart module

- Stores only product ID, selected size, selected colour, and quantity.
- Rehydrates safely from `localStorage`.
- Uses catalogue data for display; its displayed subtotal is not authoritative.
- Does not call Appwrite directly.

### Authentication module

- Uses Clerk for identity and session state.
- Provides sign-in/sign-up pages and account navigation.
- Server resources use Clerk's server-side `auth()` helper (or the current documented equivalent for the installed SDK) to identify the customer.

### Order module

- Validates the incoming checkout payload.
- Resolves each product and selected variant from the trusted catalogue.
- Calculates all line totals and the order total using integer minor units.
- Generates a server-side order number.
- Creates the order and item snapshots in one Appwrite TablesDB transaction.
- Reads order history and order details only for the current authenticated customer.

### Appwrite module

- Initializes the Appwrite Node Server SDK in a server-only module.
- Exposes the minimum TablesDB operations needed by the order service.
- Reads endpoint, project ID, API key, database ID, and table IDs from environment variables.
- Never exports an initialized server client to browser code.

## 4. Suggested source layout

Adapt this to the existing repository rather than forcing a restructure:

```text
src/
  app/
    (store)/
      page.tsx
      shop/page.tsx
      products/[slug]/page.tsx
      cart/page.tsx
      checkout/page.tsx
      checkout/success/[orderNumber]/page.tsx
      account/page.tsx
      account/orders/page.tsx
      account/orders/[orderId]/page.tsx
    sign-in/[[...sign-in]]/page.tsx
    sign-up/[[...sign-up]]/page.tsx
    api/orders/route.ts
    api/orders/[orderId]/route.ts
  components/
    layout/
    products/
    cart/
    orders/
    ui/
  features/
    catalogue/
    cart/
    orders/
  lib/
    appwrite/
    clerk/
    validation/
  types/
```

This is a suggested organization, not a requirement to move working files unnecessarily.

## 5. Order creation sequence

1. Browser submits `checkoutKey` and cart lines.
2. Route Handler obtains the current Clerk user ID from the verified session.
3. Zod validates the payload shape and quantity bounds.
4. Order service resolves every product, size, and colour from the static catalogue.
5. Order service calculates subtotal and total in integer cents.
6. Service checks whether the same checkout key has already produced an order for this customer.
7. Service starts an Appwrite TablesDB transaction.
8. It stages one order row and all related order-item rows.
9. It commits the transaction. If an operation fails, it rolls back where the SDK supports rollback.
10. Route Handler returns a safe order DTO.
11. The client clears the cart and navigates to confirmation only after success.

Use the currently installed Appwrite SDK and current official transaction documentation to verify exact method signatures. Do not invent SDK methods.

## 6. Order read sequence

- For order history, obtain the Clerk user ID on the server and query `orders` using that ID, with stable descending pagination.
- For order detail, look up the requested order and verify its `clerkUserId` equals the authenticated user before retrieving or returning the order's item rows.
- Never accept `clerkUserId` as a query/body parameter from the browser.

## 7. Rendering and state principles

- Server Components are the default.
- Use Client Components only when interactivity or browser APIs require them.
- Avoid duplicating server-owned order data in client state.
- Persist only the cart in `localStorage`.
- Validate stored cart content when reading it; treat browser storage as untrusted input.
- Use server-derived price values for every saved order.

## 8. Architectural constraints

Keep this solution as one small Next.js application with two Appwrite tables. Do not introduce additional infrastructure or a generalized commerce platform. Add an abstraction only when it removes real duplication or isolates a concrete provider boundary required by the approved scope.
