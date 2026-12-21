# Testing and Acceptance — Atelier Lite

## 1. Testing goal

Verify the complete customer journey and the critical trust boundaries. Tests should be small and relevant to the demo. Do not build an elaborate testing platform.

First inspect the repository for existing test tools and scripts. Reuse compatible tooling. Add only the minimum missing tooling needed to verify core behavior.

## 2. Unit tests

Test pure logic for:

- Product lookup by ID and slug.
- Variant availability validation.
- Cart line normalization and duplicate-line behavior.
- Cart quantity bounds.
- Defensive parsing of persisted cart data.
- Money calculations using integer minor units.
- Order request Zod schema.
- Server-side price calculation from the static catalogue.
- Order DTO mapping.

## 3. Integration tests

Where practical, test the order service with a development/test Appwrite project or a controlled test boundary:

- Valid order creates one parent row and the expected item rows.
- Invalid product or variant is rejected.
- Invalid quantity is rejected.
- Browser-supplied totals cannot alter the saved total.
- Repeated checkout key does not create a duplicate order.
- Failed transaction does not leave a partial order.
- Order list is filtered by authenticated customer ID.
- Order detail is unavailable to a different customer.

Never use real customer data or production secrets in automated tests.

## 4. Browser acceptance journey

Verify in a real browser at desktop and mobile widths:

1. Open homepage while signed out.
2. Navigate to the shop.
3. Search or filter the catalogue.
4. Open a product.
5. Select a valid size and colour.
6. Add it to cart.
7. Refresh and confirm cart persistence.
8. Change quantity and remove an item.
9. Add a valid item again and proceed to checkout.
10. Confirm signed-out checkout routes through Clerk.
11. Complete sign-in.
12. Confirm checkout shows the demo-purchase disclosure and no payment fields.
13. Confirm the order.
14. Verify confirmation only appears after successful persistence.
15. Open order history and verify the new order appears.
16. Open order detail and verify item snapshots.
17. Sign out and verify protected pages are not accessible.

## 5. Security acceptance

- [ ] An anonymous request cannot create an order.
- [ ] An anonymous request cannot list or fetch orders.
- [ ] The browser cannot supply the owner ID used for persistence.
- [ ] A customer cannot read an order owned by another Clerk user.
- [ ] A customer cannot submit a trusted price or total.
- [ ] Unsupported variants and malformed payloads are rejected.
- [ ] Appwrite server credentials do not appear in client assets.
- [ ] Errors do not expose secrets or internal stack traces.

## 6. UX acceptance

- [ ] Main pages work at mobile, tablet, and desktop sizes.
- [ ] Empty catalogue, empty cart, and empty order-history states are clear.
- [ ] Forms and selectors are keyboard accessible.
- [ ] Focus states and labels are present.
- [ ] Product images have appropriate alternative text.
- [ ] Purchase simulation is disclosed before confirmation.
- [ ] No interface implies that real money was collected.

## 7. Build and release checks

Run only scripts that exist in `package.json`. The release candidate should pass:

- Formatting check, if configured.
- Lint.
- TypeScript type check.
- Unit/integration tests.
- Production build.
- Browser acceptance journey.
- Production smoke test after deployment.

## 8. Definition of done

The release is accepted when:

- The approved scope is implemented without unrelated features.
- The customer journey works end-to-end.
- Appwrite order records are correct and customer-scoped.
- Authentication and ownership checks pass.
- Automated and browser checks pass or any remaining limitation is explicitly approved.
- Vercel deployment is usable.
- The repository contains no committed secrets.
- Actual agent usage is reported and total project spend remains within USD 100.
