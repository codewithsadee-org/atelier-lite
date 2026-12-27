import {
  getProductById,
  isValidQuantity,
  isValidVariant,
} from '@/features/catalogue/helpers';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';

import {
  MAX_CART_LINES,
  type AddCartLineResult,
  type CartLine,
  type ResolvedCartLine,
} from './types';

export function getCartLineKey(
  line: Pick<CartLine, 'productId' | 'size' | 'color'>,
): string {
  return `${line.productId}::${line.size}::${line.color}`;
}

export function clampCartQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) {
    return 1;
  }

  return Math.min(MAX_ITEM_QUANTITY, Math.max(1, Math.trunc(quantity)));
}

function isCartLineRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function sanitizeCartLines(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const mergedByKey = new Map<string, CartLine>();

  for (const entry of raw) {
    if (!isCartLineRecord(entry)) {
      continue;
    }

    const { productId, size, color, quantity } = entry;
    if (
      typeof productId !== 'string' ||
      typeof size !== 'string' ||
      typeof color !== 'string' ||
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1
    ) {
      continue;
    }

    const product = getProductById(productId);
    if (!product || !isValidVariant(product, size, color)) {
      continue;
    }

    const key = getCartLineKey({ productId, size, color });
    const existing = mergedByKey.get(key);

    if (existing) {
      mergedByKey.set(key, {
        ...existing,
        quantity: clampCartQuantity(existing.quantity + quantity),
      });
      continue;
    }

    if (mergedByKey.size >= MAX_CART_LINES) {
      break;
    }

    mergedByKey.set(key, {
      productId,
      size,
      color,
      quantity: clampCartQuantity(quantity),
    });
  }

  return Array.from(mergedByKey.values());
}

export function addCartLineWithResult(
  lines: readonly CartLine[],
  incoming: CartLine,
): { lines: CartLine[]; result: AddCartLineResult } {
  const product = getProductById(incoming.productId);
  if (
    !product ||
    !isValidVariant(product, incoming.size, incoming.color) ||
    !isValidQuantity(incoming.quantity)
  ) {
    return {
      lines: [...lines],
      result: { addedQuantity: 0, reason: 'invalid' },
    };
  }

  const incomingKey = getCartLineKey(incoming);
  let found = false;
  let addedQuantity = 0;

  const updated = lines.map((line) => {
    if (getCartLineKey(line) !== incomingKey) {
      return line;
    }

    found = true;
    const nextQuantity = clampCartQuantity(line.quantity + incoming.quantity);
    addedQuantity = nextQuantity - line.quantity;
    return {
      ...line,
      quantity: nextQuantity,
    };
  });

  if (found) {
    if (addedQuantity === 0) {
      return {
        lines: updated,
        result: { addedQuantity: 0, reason: 'max-quantity' },
      };
    }

    return {
      lines: updated,
      result: {
        addedQuantity,
        reason: addedQuantity < incoming.quantity ? 'capped' : 'added',
      },
    };
  }

  if (lines.length >= MAX_CART_LINES) {
    return {
      lines: updated,
      result: { addedQuantity: 0, reason: 'max-lines' },
    };
  }

  const clampedIncoming = clampCartQuantity(incoming.quantity);
  return {
    lines: [
      ...updated,
      {
        productId: incoming.productId,
        size: incoming.size,
        color: incoming.color,
        quantity: clampedIncoming,
      },
    ],
    result: {
      addedQuantity: clampedIncoming,
      reason: clampedIncoming < incoming.quantity ? 'capped' : 'added',
    },
  };
}

export function addCartLine(
  lines: readonly CartLine[],
  incoming: CartLine,
): CartLine[] {
  return addCartLineWithResult(lines, incoming).lines;
}

export function updateCartLineQuantity(
  lines: readonly CartLine[],
  key: string,
  quantity: number,
): CartLine[] {
  if (!Number.isInteger(quantity)) {
    return [...lines];
  }

  if (quantity <= 0) {
    return removeCartLine(lines, key);
  }

  const clamped = clampCartQuantity(quantity);

  return lines.map((line) =>
    getCartLineKey(line) === key ? { ...line, quantity: clamped } : line,
  );
}

export function removeCartLine(
  lines: readonly CartLine[],
  key: string,
): CartLine[] {
  return lines.filter((line) => getCartLineKey(line) !== key);
}

export function removePurchasedLines(
  currentLines: readonly CartLine[],
  purchasedLines: readonly CartLine[],
): CartLine[] {
  const purchasedByKey = new Map<string, number>();
  for (const line of purchasedLines) {
    const key = getCartLineKey(line);
    purchasedByKey.set(key, (purchasedByKey.get(key) ?? 0) + line.quantity);
  }

  const remaining: CartLine[] = [];
  for (const line of currentLines) {
    const key = getCartLineKey(line);
    const purchasedQty = purchasedByKey.get(key) ?? 0;
    if (purchasedQty <= 0) {
      remaining.push(line);
      continue;
    }

    const nextQuantity = line.quantity - purchasedQty;
    if (nextQuantity > 0) {
      remaining.push({ ...line, quantity: nextQuantity });
    }
  }

  return remaining;
}

export function resolveCartLines(
  lines: readonly CartLine[],
): ResolvedCartLine[] {
  const resolved: ResolvedCartLine[] = [];

  for (const line of lines) {
    const product = getProductById(line.productId);
    if (
      !product ||
      !isValidVariant(product, line.size, line.color) ||
      !isValidQuantity(line.quantity)
    ) {
      continue;
    }

    const unitPriceMinor = product.priceMinor;
    resolved.push({
      key: getCartLineKey(line),
      line,
      product,
      unitPriceMinor,
      lineTotalMinor: unitPriceMinor * line.quantity,
    });
  }

  return resolved;
}

export function getCartItemCount(lines: readonly CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function getCartSubtotalMinor(
  resolvedLines: readonly ResolvedCartLine[],
): number {
  return resolvedLines.reduce((sum, item) => sum + item.lineTotalMinor, 0);
}
