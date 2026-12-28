import { describe, expect, it } from 'vitest';

import { getAllProducts } from '@/features/catalogue/helpers';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';
import {
  createOrderRequestSchema,
  parseOrderListQuery,
} from '@/lib/validation/orders';

import {
  doesDraftMatchOrderItems,
  generateOrderNumber,
  prepareOrderDraft,
} from './pricing';
import {
  resolveNextOrderStatus,
  verifyPaymentIntentMatchesOrder,
} from './status';

const [firstProduct, secondProduct] = getAllProducts();

describe('order validation & server-side pricing', () => {
  it('validates a checkout payload and strips untrusted client fields', () => {
    const parsed = createOrderRequestSchema.safeParse({
      checkoutKey: 'chk_demo_12345678',
      clerkUserId: 'spoofed_user',
      totalMinor: 1,
      items: [
        {
          productId: firstProduct.id,
          size: firstProduct.availableSizes[0],
          color: firstProduct.availableColors[0],
          quantity: 2,
          unitPriceMinor: 1,
        },
      ],
    });

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data).toEqual({
        checkoutKey: 'chk_demo_12345678',
        items: [
          {
            productId: firstProduct.id,
            size: firstProduct.availableSizes[0],
            color: firstProduct.availableColors[0],
            quantity: 2,
          },
        ],
      });
    }
  });

  it('rejects empty carts, invalid quantities, and malformed checkout keys', () => {
    expect(
      createOrderRequestSchema.safeParse({
        checkoutKey: 'short',
        items: [],
      }).success,
    ).toBe(false);

    expect(
      createOrderRequestSchema.safeParse({
        checkoutKey: 'valid_key_123456',
        items: [
          {
            productId: firstProduct.id,
            size: firstProduct.availableSizes[0],
            color: firstProduct.availableColors[0],
            quantity: MAX_ITEM_QUANTITY + 1,
          },
        ],
      }).success,
    ).toBe(false);
  });

  it('recalculates trusted prices and snapshots from the static catalogue', () => {
    const result = prepareOrderDraft([
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 2,
      },
      {
        productId: secondProduct.id,
        size: secondProduct.availableSizes[0],
        color: secondProduct.availableColors[0],
        quantity: 1,
      },
    ]);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.draft.currency).toBe('USD');
      expect(result.draft.status).toBe('pending_payment');
      expect(result.draft.itemCount).toBe(3);
      expect(result.draft.subtotalMinor).toBe(
        firstProduct.priceMinor * 2 + secondProduct.priceMinor,
      );
      expect(result.draft.totalMinor).toBe(result.draft.subtotalMinor);
      expect(result.draft.items[0].productName).toBe(firstProduct.name);
      expect(result.draft.items[0].unitPriceMinor).toBe(
        firstProduct.priceMinor,
      );
    }
  });

  it('merges duplicate variant lines and rejects when combined quantity exceeds max', () => {
    const merged = prepareOrderDraft([
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 3,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 2,
      },
    ]);
    expect(merged.ok).toBe(true);
    if (merged.ok) {
      expect(merged.draft.items).toHaveLength(1);
      expect(merged.draft.items[0].quantity).toBe(5);
    }

    const overflow = prepareOrderDraft([
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 7,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 5,
      },
    ]);
    expect(overflow.ok).toBe(false);
  });

  it('rejects unknown products and unsupported variants', () => {
    expect(
      prepareOrderDraft([
        {
          productId: 'non-existent-id',
          size: 'M',
          color: 'Oat',
          quantity: 1,
        },
      ]).ok,
    ).toBe(false);

    expect(
      prepareOrderDraft([
        {
          productId: firstProduct.id,
          size: 'XXXL',
          color: firstProduct.availableColors[0],
          quantity: 1,
        },
      ]).ok,
    ).toBe(false);
  });

  it('generates formatted human-readable order numbers', () => {
    const orderNumber = generateOrderNumber(new Date('2026-12-27T00:00:00Z'));
    expect(orderNumber).toMatch(/^ATL-20261227-[0-9A-F]{6}$/);
  });

  it('detects matching vs conflicting cart payloads for checkoutKey reuse', () => {
    const prepared = prepareOrderDraft([
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 1,
      },
      {
        productId: secondProduct.id,
        size: secondProduct.availableSizes[0],
        color: secondProduct.availableColors[0],
        quantity: 2,
      },
    ]);
    expect(prepared.ok).toBe(true);
    if (!prepared.ok) return;

    // Same lines in reversed order should match
    const reversed = [...prepared.draft.items].reverse();
    expect(doesDraftMatchOrderItems(prepared.draft, reversed)).toBe(true);

    // Changed quantity should conflict
    const changedQty = prepared.draft.items.map((item, idx) =>
      idx === 0
        ? {
            ...item,
            quantity: item.quantity + 1,
            lineTotalMinor: item.unitPriceMinor * (item.quantity + 1),
          }
        : item,
    );
    expect(doesDraftMatchOrderItems(prepared.draft, changedQty)).toBe(false);

    // Missing line should conflict
    expect(
      doesDraftMatchOrderItems(prepared.draft, [prepared.draft.items[0]]),
    ).toBe(false);
  });

  it('clamps order list pagination parameters safely', () => {
    expect(parseOrderListQuery(new URLSearchParams())).toEqual({
      page: 1,
      limit: 10,
    });
    expect(parseOrderListQuery(new URLSearchParams('page=2&limit=25'))).toEqual(
      {
        page: 2,
        limit: 25,
      },
    );
    expect(
      parseOrderListQuery(new URLSearchParams('page=-3&limit=999')),
    ).toEqual({
      page: 1,
      limit: 50,
    });
  });

  it('enforces monotonic Stripe webhook order status transitions', () => {
    expect(resolveNextOrderStatus('pending_payment', 'processing')).toEqual({
      shouldUpdate: true,
      nextStatus: 'processing',
    });
    expect(resolveNextOrderStatus('processing', 'paid')).toEqual({
      shouldUpdate: true,
      nextStatus: 'paid',
    });
    expect(resolveNextOrderStatus('payment_failed', 'paid')).toEqual({
      shouldUpdate: true,
      nextStatus: 'paid',
    });
    // Terminal paid orders must never downgrade on out-of-order events
    expect(resolveNextOrderStatus('paid', 'payment_failed')).toEqual({
      shouldUpdate: false,
      nextStatus: 'paid',
    });
    expect(resolveNextOrderStatus('paid', 'cancelled')).toEqual({
      shouldUpdate: false,
      nextStatus: 'paid',
    });
    expect(resolveNextOrderStatus('demo_completed', 'cancelled')).toEqual({
      shouldUpdate: false,
      nextStatus: 'demo_completed',
    });
    expect(resolveNextOrderStatus('cancelled', 'payment_failed')).toEqual({
      shouldUpdate: false,
      nextStatus: 'cancelled',
    });
  });

  it('verifies PaymentIntent amount and currency against server order totals', () => {
    expect(
      verifyPaymentIntentMatchesOrder(
        { totalMinor: 48000, currency: 'USD' },
        { amount: 48000, currency: 'usd' },
      ),
    ).toEqual({ ok: true });

    expect(
      verifyPaymentIntentMatchesOrder(
        { totalMinor: 48000, currency: 'USD' },
        { amount: 100, currency: 'usd' },
      ).ok,
    ).toBe(false);

    expect(
      verifyPaymentIntentMatchesOrder(
        { totalMinor: 48000, currency: 'USD' },
        { amount: 48000, currency: 'eur' },
      ).ok,
    ).toBe(false);
  });
});
