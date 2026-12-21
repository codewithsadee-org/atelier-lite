# Design Guidelines — Atelier Lite

## 1. Brand direction

Atelier is a fictional fashion label. The interface should feel contemporary, editorial, restrained, and quietly premium. Use minimal-luxury styling rather than a generic commerce template or an application dashboard aesthetic.

The design should let product photography and typography carry the brand.

## 2. Visual principles

- Strong editorial typography and deliberate whitespace.
- Neutral base colours such as warm white, ivory, sand, charcoal, and muted grey.
- One restrained accent tone where it improves hierarchy.
- Large, high-quality product imagery with consistent aspect ratios.
- Simple borders and subtle surface contrast instead of heavy shadows.
- Clear hierarchy between collection titles, product names, prices, and utility controls.
- Consistent spacing and alignment across desktop and mobile.

The exact colour tokens, typefaces, and component styling can be proposed by the agent during the initial design task. Show the direction in the application before applying it broadly; do not create an elaborate design system unrelated to the demo.

## 3. Page composition

### Homepage

- Editorial hero with one clear headline and Shop collection action.
- Featured products or a featured collection.
- A concise brand statement.
- A clean footer.

### Shop

- Page title and short introduction.
- Search, category filters, and sorting controls.
- Responsive product grid.
- Clear product cards with image, name, category where useful, and formatted price.
- Helpful empty state.

### Product detail

- Prominent product image gallery or image stack.
- Product title, price, and description.
- Size and colour selectors with clear selected states.
- Quantity control and Add to cart action.
- Inline validation feedback.

### Cart

- Clear line-item rows with image, product, chosen options, quantity, and line total.
- Quantity adjustment and remove actions.
- Subtotal and checkout action.
- Empty-cart recovery path back to Shop.

### Checkout

- Focused summary of selected items and subtotal.
- Clear statement: this is a demo purchase; no payment is collected.
- One explicit confirmation action.
- No payment-card or shipping-address fields.

### Account and orders

- Simple account navigation.
- Order list with readable order number, date, total, and status.
- Order detail with item snapshots and selected variants.
- Clear empty state for a first-time customer.

## 4. Components

Build only components needed by the page flows, for example:

- `SiteHeader`, `SiteFooter`, `MobileNavigation`.
- `ProductCard`, `ProductGrid`, `ProductFilters`.
- `ProductGallery`, `VariantSelector`, `QuantitySelector`.
- `CartLineItem`, `CartSummary`.
- `OrderSummary`, `OrderListItem`, `OrderStatusLabel`.
- Reusable form controls, buttons, dialogs, skeletons, and alerts.

Use shadcn/ui primitives selectively. Avoid building a component library as a separate project.

## 5. Responsive behavior

- Design mobile layouts intentionally; do not merely shrink desktop grids.
- Keep product controls usable with touch.
- Prevent horizontal overflow on catalogue and order pages.
- Keep key purchase actions visible and understandable on small screens.
- Ensure navigation works with keyboard and touch.

## 6. Accessibility

- Use semantic page landmarks and heading order.
- Provide visible keyboard focus indicators.
- Associate labels and error messages with form controls.
- Use buttons for actions and links for navigation.
- Provide descriptive alt text for meaningful product images.
- Do not communicate selected, unavailable, or error states using colour alone.
- Respect reduced-motion preferences.
- Maintain sufficient text and control contrast.

## 7. Content tone

Use concise, confident, editorial copy. Avoid exaggerated luxury clichés, fake urgency, fake reviews, fake stock warnings, and claims about materials or sustainability that are not backed by the demo product data.

Clearly label the simulated purchase so visitors are never led to believe that money was collected.
