import { describe, expect, it } from 'vitest';

import { getAllProducts } from '@/features/catalogue/helpers';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';

import {
  addCartLine,
  addCartLineWithResult,
  getCartItemCount,
  getCartLineKey,
  getCartSubtotalMinor,
  removeCartLine,
  removePurchasedLines,
  resolveCartLines,
  sanitizeCartLines,
  updateCartLineQuantity,
} from './helpers';
import { parseStoredCart } from './storage';
import { MAX_CART_LINES, type CartLine } from './types';

const [firstProduct, secondProduct] = getAllProducts();

describe('cart helpers', () => {
  it('adds a valid line and merges identical product/size/colour variants', () => {
    const baseLine: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 2,
    };

    const once = addCartLine([], baseLine);
    expect(once).toEqual([baseLine]);

    const merged = addCartLine(once, { ...baseLine, quantity: 3 });
    expect(merged).toEqual([{ ...baseLine, quantity: 5 }]);
  });

  it('keeps distinct sizes and colours as separate cart lines', () => {
    const firstVariant: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 1,
    };
    const secondSize: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[1],
      color: firstProduct.availableColors[0],
      quantity: 1,
    };
    const secondColor: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[1],
      quantity: 2,
    };

    let lines = addCartLine([], firstVariant);
    lines = addCartLine(lines, secondSize);
    lines = addCartLine(lines, secondColor);

    expect(lines).toHaveLength(3);
    expect(getCartItemCount(lines)).toBe(4);
  });

  it('clamps merged and updated quantities to MAX_ITEM_QUANTITY', () => {
    const line: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 8,
    };

    const merged = addCartLine([line], { ...line, quantity: 5 });
    expect(merged[0].quantity).toBe(MAX_ITEM_QUANTITY);

    const key = getCartLineKey(line);
    const updated = updateCartLineQuantity(merged, key, 99);
    expect(updated[0].quantity).toBe(MAX_ITEM_QUANTITY);
  });

  it('removes lines explicitly or when quantity is updated to zero', () => {
    const lineA: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 1,
    };
    const lineB: CartLine = {
      productId: secondProduct.id,
      size: secondProduct.availableSizes[0],
      color: secondProduct.availableColors[0],
      quantity: 2,
    };

    const afterZero = updateCartLineQuantity(
      [lineA, lineB],
      getCartLineKey(lineA),
      0,
    );
    expect(afterZero).toEqual([lineB]);

    const afterRemove = removeCartLine(afterZero, getCartLineKey(lineB));
    expect(afterRemove).toEqual([]);
  });

  it('derives prices and subtotal from the static catalogue', () => {
    const lines: CartLine[] = [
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
    ];

    const resolved = resolveCartLines(lines);
    expect(resolved).toHaveLength(2);
    expect(resolved[0].lineTotalMinor).toBe(firstProduct.priceMinor * 2);
    expect(getCartSubtotalMinor(resolved)).toBe(
      firstProduct.priceMinor * 2 + secondProduct.priceMinor,
    );
  });

  it('safely drops malformed or stale localStorage entries on rehydration', () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart('not valid json {')).toEqual([]);
    expect(parseStoredCart('{"not":"an array"}')).toEqual([]);

    const mixedPayload = [
      null,
      'string',
      {
        productId: 'missing-product',
        size: 'M',
        color: 'Black',
        quantity: 1,
      },
      {
        productId: firstProduct.id,
        size: 'INVALID_SIZE',
        color: firstProduct.availableColors[0],
        quantity: 1,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: 'INVALID_COLOR',
        quantity: 1,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 0,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 2.5,
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 3,
        priceMinor: 1, // ignored untrusted extra field
      },
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: 9,
      },
    ];

    const sanitized = sanitizeCartLines(mixedPayload);
    expect(sanitized).toEqual([
      {
        productId: firstProduct.id,
        size: firstProduct.availableSizes[0],
        color: firstProduct.availableColors[0],
        quantity: MAX_ITEM_QUANTITY,
      },
    ]);

    expect(parseStoredCart(JSON.stringify(mixedPayload))).toEqual(sanitized);
  });

  it('reports accurate add results when capped or at cart capacity', () => {
    const baseLine: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 8,
    };

    const capped = addCartLineWithResult([baseLine], {
      ...baseLine,
      quantity: 5,
    });
    expect(capped.result).toEqual({ addedQuantity: 2, reason: 'capped' });

    const atMax = addCartLineWithResult(capped.lines, {
      ...baseLine,
      quantity: 1,
    });
    expect(atMax.result).toEqual({ addedQuantity: 0, reason: 'max-quantity' });

    const fullCart: CartLine[] = Array.from(
      { length: MAX_CART_LINES },
      (_, index) => ({
        productId: `placeholder-${index}`,
        size: 'M',
        color: 'Oat',
        quantity: 1,
      }),
    );
    const overLines = addCartLineWithResult(fullCart, {
      productId: secondProduct.id,
      size: secondProduct.availableSizes[0],
      color: secondProduct.availableColors[0],
      quantity: 1,
    });
    expect(overLines.result).toEqual({
      addedQuantity: 0,
      reason: 'max-lines',
    });
  });

  it('removes only purchased quantities so concurrent tab additions are preserved', () => {
    const purchasedLine: CartLine = {
      productId: firstProduct.id,
      size: firstProduct.availableSizes[0],
      color: firstProduct.availableColors[0],
      quantity: 2,
    };
    const concurrentNewLine: CartLine = {
      productId: secondProduct.id,
      size: secondProduct.availableSizes[0],
      color: secondProduct.availableColors[0],
      quantity: 1,
    };

    const currentCart: CartLine[] = [
      { ...purchasedLine, quantity: 3 },
      concurrentNewLine,
    ];

    expect(removePurchasedLines(currentCart, [purchasedLine])).toEqual([
      { ...purchasedLine, quantity: 1 },
      concurrentNewLine,
    ]);
    expect(removePurchasedLines([purchasedLine], [purchasedLine])).toEqual([]);
  });
});
