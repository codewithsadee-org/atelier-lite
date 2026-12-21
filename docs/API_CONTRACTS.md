# API Contracts — Atelier Lite

## 1. API scope

The application exposes only the order operations required by the customer journey. The product catalogue is imported from static TypeScript data and does not need a database API.

Use Next.js Route Handlers. Protect each operation on the server with Clerk authentication and validate all untrusted input with Zod.

## 2. Shared conventions

- JSON request and response bodies.
- Money values are integer minor units.
- Currency is an explicit ISO code; the initial value is `USD`.
- The server derives the customer ID from Clerk.
- Do not accept a customer ID, product price, subtotal, total, or order status as authoritative client input.
- Return predictable error objects without internal details.
- Use appropriate HTTP status codes.

Suggested error shape:

```ts
type ApiError = {
  error: {
    code: string;
    message: string;
  };
};
```

## 3. Create order

`POST /api/orders`

Authentication: required.

Request:

```ts
type CreateOrderRequest = {
  checkoutKey: string; // unique UUID generated for this checkout attempt
  items: Array<{
    productId: string;
    size: string;
    color: string;
    quantity: number;
  }>;
};
```

Validation rules:

- `checkoutKey` must be a valid UUID or the chosen documented unique-token format.
- `items` must contain at least one line.
- Set a small maximum number of distinct lines suitable for this demo.
- `quantity` must be an integer greater than zero and no greater than the documented per-line limit.
- Product IDs and variants must exist in the trusted catalogue.
- Reject malformed, duplicate, or unsupported variant combinations according to the cart normalization rules.

The server must authenticate the user, derive `clerkUserId`, resolve product data, calculate prices, generate `orderNumber`, and persist the order plus item snapshots transactionally.

Success response (`201` for a newly created order; `200` when returning an idempotently existing order):

```ts
type OrderDto = {
  id: string;
  orderNumber: string;
  currency: "USD";
  subtotalMinor: number;
  totalMinor: number;
  itemCount: number;
  status: "demo_completed";
  createdAt: string;
  items: OrderItemDto[];
};

type OrderItemDto = {
  id: string;
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};
```

Possible errors:

| Status | Code | Meaning |
|---:|---|---|
| 400 | `INVALID_ORDER` | Payload or variant validation failed |
| 401 | `UNAUTHENTICATED` | No valid Clerk session |
| 409 | `CHECKOUT_CONFLICT` | Checkout key conflicts with a different payload |
| 500 | `ORDER_CREATE_FAILED` | Persistence failed; no success should be shown |

## 4. List current customer's orders

`GET /api/orders?page=1&limit=10`

Authentication: required.

- Derive the customer ID from Clerk.
- Query only rows owned by that customer.
- Apply stable descending pagination by creation time.
- Clamp the page size to a small maximum.

Response:

```ts
type OrderListResponse = {
  items: Array<Omit<OrderDto, "items">>;
  page: number;
  limit: number;
  hasMore: boolean;
};
```

An empty history returns `200` with an empty `items` array.

## 5. Get one order

`GET /api/orders/[orderId]`

Authentication: required.

- Validate the route identifier.
- Fetch the order and verify its `clerkUserId` matches the current Clerk user.
- Only then retrieve and return its item rows.
- Return `404` for a missing order or an order not owned by the current customer. Do not reveal whether another customer's order exists.

## 6. Idempotency

The client creates one checkout key when the checkout attempt begins and reuses it for retries of that attempt. The server stores the key with the order and enforces uniqueness. A new user-initiated checkout after cart changes uses a new key.

The server must not rely solely on a disabled button to prevent duplicate records.

## 7. API response hygiene

- Return DTOs, not raw Appwrite SDK models.
- Never return Clerk secrets, Appwrite credentials, internal stack traces, or API keys.
- Do not log complete authentication tokens or full request headers.
- Never return another customer's records.
