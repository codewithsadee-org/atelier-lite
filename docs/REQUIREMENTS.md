# Product Requirements — Atelier Lite

## 1. Product summary

Atelier Lite is a responsive fashion storefront and a minimal full-stack ordering demonstration. It uses Next.js, Clerk, and Appwrite TablesDB. Customers browse a static product catalogue, maintain a local cart, authenticate, place a simulated order, and view their order history.

## 2. Functional requirements

### 2.1 Storefront

- Provide a branded homepage with a concise value proposition, featured collection, and clear path to shop.
- Provide a responsive navigation system with shop, cart, and account entry points.
- Provide a footer with basic brand and navigation information.
- Use locally bundled or static product imagery.

### 2.2 Product catalogue

- Display a curated collection of products from a typed static catalogue.
- Each product must have a stable ID, slug, name, description, category, price in USD minor units, image paths, available sizes, available colours, and optional featured metadata.
- Support simple text search across product name and description.
- Support category filtering and sorting by relevance/default order, price ascending, and price descending.
- Show a useful empty state when no products match.
- Do not provide catalogue editing through the application.

### 2.3 Product details

- Provide a detail page for each product.
- Display product imagery, name, description, formatted price, and available options.
- Require a valid size and colour selection before adding a variant to the cart.
- Provide clear feedback when a required option has not been selected.
- Reject invalid variants when the server later receives them for checkout.

### 2.4 Shopping cart

- Store cart lines in the current browser using `localStorage`.
- A cart line represents a product ID, size, colour, and quantity.
- Adding the same product with the same size and colour should increment the existing line rather than create confusing duplicates.
- Changing the size or colour creates a distinct line.
- Allow quantity updates and item removal.
- Enforce a reasonable per-line quantity limit in both UI and server validation.
- Show line totals and a subtotal calculated from the local catalogue for display only.
- Restore a valid cart after refresh. Ignore or safely remove malformed/stale cart entries.
- Do not store customer identity or order records in `localStorage`.

### 2.5 Authentication

- Use Clerk for sign-up, sign-in, sign-out, and session state.
- Allow public browsing without authentication.
- Require authentication to create an order and access order history.
- Return the customer to the intended checkout/account destination after successful sign-in where practical.
- Do not add custom password handling or a second identity store.

### 2.6 Simulated checkout

- Show the selected cart items, quantities, variants, and calculated subtotal.
- Clearly explain that this is a demonstration purchase and no payment will be taken.
- Do not request card details or shipping information.
- Require an explicit confirmation action.
- Submit only product IDs, selected variants, quantities, and a unique checkout key to the server.
- The server must authenticate the customer, validate every line, look up current prices from the trusted catalogue, calculate the total, and persist the order.
- Prevent repeated clicks or retries from creating duplicate orders for the same checkout attempt.
- Show a clear result after successful creation. Do not show success if persistence fails.

### 2.7 Customer orders

- Provide an authenticated order history page.
- Show each order's order number, creation date, total, currency, status, and item count.
- Provide an order detail page with item snapshots, selected variants, quantities, unit prices, and line totals.
- A customer must only receive records associated with their authenticated Clerk user ID.
- Handle empty history and missing/not-owned order states clearly.

### 2.8 Persistence

- Use Appwrite TablesDB for two tables: `orders` and `order_items`.
- Store order and item data using integer minor currency units.
- Store a snapshot of product name, selected variants, quantity, and unit price at the time of order creation.
- Create the parent order and its item rows atomically using an Appwrite TablesDB transaction when supported by the selected SDK version.
- Use server-generated order numbers and server-derived customer identity.

## 3. Page requirements

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Brand homepage and featured products |
| `/shop` | Public | Searchable and filterable catalogue |
| `/products/[slug]` | Public | Product details and variant selection |
| `/cart` | Public | Browser-persisted cart |
| `/sign-in` | Public | Clerk sign-in experience |
| `/sign-up` | Public | Clerk sign-up experience |
| `/checkout` | Authenticated | Review and confirm demo purchase |
| `/checkout/success/[orderId]` | Authenticated | Order confirmation |
| `/account` | Authenticated | Account landing / navigation |
| `/account/orders` | Authenticated | Current customer's order history |
| `/account/orders/[orderId]` | Authenticated | One owned order and its item details |

Route naming may be adjusted to match the installed Clerk and Next.js conventions, but the user-facing journey must remain equivalent.

## 4. Quality requirements

### Security and privacy

- Protect customer-specific data at the server resource boundary.
- Never trust a user ID supplied by the browser.
- Keep Appwrite credentials server-only.
- Validate all request bodies and route identifiers.
- Do not collect payment or shipping data.

### Performance

- Prefer Server Components for static and server-rendered content.
- Keep client-side JavaScript limited to interactive components.
- Use appropriately sized local images and Next.js image optimization where practical.
- Avoid unnecessary external services and runtime requests.

### Accessibility

- Use semantic landmarks, headings, labels, and buttons.
- Support keyboard navigation and visible focus states.
- Provide text alternatives for meaningful images.
- Ensure form errors are associated with their inputs.
- Maintain readable contrast and responsive layouts.

### Maintainability

- Keep the product catalogue typed and centralized.
- Separate UI components, server validation, order services, and Appwrite client setup.
- Avoid speculative abstractions and unnecessary dependencies.

## 5. Explicit product boundaries

This release has no live payment flow, fulfilment process, shipping or tax calculation, stock reservation, promotions, wishlists, staff dashboard, product editor, or analytics area. Do not implement these as hidden assumptions or partial features.
