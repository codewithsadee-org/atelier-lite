# Data Model — Appwrite TablesDB

## 1. Persistence approach

Use one Appwrite database containing two TablesDB tables: `orders` and `order_items`. The catalogue remains a static typed TypeScript module. The cart remains in browser `localStorage`.

Only completed demo orders are persisted. Order rows contain a purchase-time summary; item rows preserve the product name, selected options, and price used for that order.

## 2. Currency and money

- The initial demonstration currency is `USD`.
- Store an explicit ISO 4217 currency code on every order.
- Store monetary values as integer minor units (for USD, cents).
- Never use floating-point values as the source of truth for order totals.
- Format minor units for display at the UI boundary.
- No exchange-rate conversion is performed.

## 3. Table: `orders`

| Column | Type | Required | Notes |
|---|---|---:|---|
| `clerkUserId` | String | Yes | Clerk user ID derived by the server |
| `orderNumber` | String | Yes | Human-readable, server-generated identifier |
| `checkoutKey` | String | Yes | Unique idempotency key for a checkout attempt |
| `currency` | String | Yes | `USD` for the initial release |
| `subtotalMinor` | Integer | Yes | Sum of item line totals in cents |
| `totalMinor` | Integer | Yes | Equal to subtotal for this demonstration |
| `itemCount` | Integer | Yes | Sum of item quantities |
| `status` | String | Yes | Fixed value: `demo_completed` |

Use Appwrite's system creation timestamp for order history rather than duplicating a timestamp column unless the selected SDK/query requirements demonstrate a concrete need.

### Indexes

Create indexes required for the actual list and lookup queries:

- Unique index on `orderNumber`.
- Unique index on `checkoutKey`.
- Index on `clerkUserId`.
- Composite index on `clerkUserId` and the system creation timestamp if required by the chosen query and supported by the current Appwrite schema tools.

Verify index definitions and constraints in the current Appwrite Console/SDK before implementation.

## 4. Table: `order_items`

| Column | Type | Required | Notes |
|---|---|---:|---|
| `orderId` | String | Yes | Parent order row ID |
| `productId` | String | Yes | Stable ID from static catalogue |
| `productName` | String | Yes | Purchase-time name snapshot |
| `size` | String | Yes | Selected size |
| `color` | String | Yes | Selected colour |
| `quantity` | Integer | Yes | Validated positive quantity |
| `unitPriceMinor` | Integer | Yes | Trusted price at order creation |
| `lineTotalMinor` | Integer | Yes | Unit price multiplied by quantity |

Create an index on `orderId` for retrieving an order's item rows.

A string `orderId` is sufficient for this small demo. If a native TablesDB relationship is used instead, keep it simple and verify its behavior before adding it.

## 5. Static product catalogue

Each product should contain:

- `id` — stable unique identifier.
- `slug` — URL-safe unique slug.
- `name` and `description`.
- `category`.
- `priceMinor` — integer USD cents.
- `images` — local paths under the public asset directory.
- `availableSizes` — supported size values.
- `availableColors` — supported colour values.
- `featured` — optional boolean.

Seed a small, curated catalogue suitable for a visual demonstration. Keep the catalogue in one typed source of truth. Do not persist product records to Appwrite.

## 6. Cart data shape

The browser cart stores only:

```ts
type CartLine = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};
```

Price, product name, and image are derived from the current catalogue when rendering. Stored cart data is untrusted and must be checked for valid product IDs, variants, and quantities before use.

## 7. Order creation consistency

Creating an order requires one parent row plus one or more item rows. Use an Appwrite TablesDB transaction so these writes commit atomically. Verify the transaction API against the installed `node-appwrite` version.

The server must:

1. Validate the cart line count and quantities.
2. Resolve product IDs from the static catalogue.
3. Validate selected sizes and colours.
4. Calculate every line total and the order total.
5. Create the order with the authenticated Clerk user ID.
6. Create each item row with purchase-time snapshots.
7. Commit the transaction and return success only after the commit succeeds.

A repeated request with the same checkout key must return the already-created order or a safe duplicate result; it must not create another order.

## 8. Data access and privacy

The Appwrite Server SDK runs only on the server and uses a restricted API key. Application-level reads must always include the authenticated user's ID. Do not return raw Appwrite responses if they expose fields the UI does not need; map rows to explicit response DTOs.

Do not store passwords, session tokens, payment details, shipping addresses, or unnecessary profile data in Appwrite.

## 9. Schema setup

Create the database and tables in the Appwrite Console or with a reviewed setup script. Use stable IDs and record them in local environment configuration. Never commit API keys. Keep development and production Appwrite resources separate where practical.
