import crypto from 'node:crypto';

import {
  getProductById,
  isValidQuantity,
  isValidVariant,
} from '@/features/catalogue/helpers';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';
import { DEFAULT_CURRENCY } from '@/lib/money';
import type { CreateOrderItemInput } from '@/lib/validation/orders';

import {
  DEMO_ORDER_STATUS,
  type OrderItemDto,
  type OrderStatus,
} from './types';

export type PreparedOrderItem = {
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type PreparedOrderDraft = {
  currency: typeof DEFAULT_CURRENCY;
  status: OrderStatus;
  subtotalMinor: number;
  totalMinor: number;
  itemCount: number;
  items: PreparedOrderItem[];
};

export type PrepareOrderDraftResult =
  { ok: true; draft: PreparedOrderDraft } | { ok: false; error: string };

export function prepareOrderDraft(
  rawItems: readonly CreateOrderItemInput[],
): PrepareOrderDraftResult {
  if (rawItems.length === 0) {
    return { ok: false, error: 'Cart must contain at least one item.' };
  }

  const mergedByKey = new Map<string, PreparedOrderItem>();

  for (const item of rawItems) {
    const product = getProductById(item.productId);
    if (!product) {
      return {
        ok: false,
        error: `Unknown product in order request: ${item.productId}.`,
      };
    }

    if (!isValidVariant(product, item.size, item.color)) {
      return {
        ok: false,
        error: `Unsupported variant (${item.size}, ${item.color}) for ${product.name}.`,
      };
    }

    if (!isValidQuantity(item.quantity)) {
      return {
        ok: false,
        error: `Quantity for ${product.name} must be between 1 and ${MAX_ITEM_QUANTITY}.`,
      };
    }

    const key = `${product.id}::${item.size}::${item.color}`;
    const existing = mergedByKey.get(key);
    const nextQuantity = (existing?.quantity ?? 0) + item.quantity;

    if (nextQuantity > MAX_ITEM_QUANTITY) {
      return {
        ok: false,
        error: `Total quantity for ${product.name} (${item.size}, ${item.color}) cannot exceed ${MAX_ITEM_QUANTITY}.`,
      };
    }

    mergedByKey.set(key, {
      productId: product.id,
      productName: product.name,
      size: item.size,
      color: item.color,
      quantity: nextQuantity,
      unitPriceMinor: product.priceMinor,
      lineTotalMinor: product.priceMinor * nextQuantity,
    });
  }

  const items = Array.from(mergedByKey.values());
  const subtotalMinor = items.reduce(
    (sum, item) => sum + item.lineTotalMinor,
    0,
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    ok: true,
    draft: {
      currency: DEFAULT_CURRENCY,
      status: DEMO_ORDER_STATUS,
      subtotalMinor,
      totalMinor: subtotalMinor,
      itemCount,
      items,
    },
  };
}

export function doesDraftMatchOrderItems(
  draft: PreparedOrderDraft,
  existingItems: readonly Pick<
    OrderItemDto,
    | 'productId'
    | 'size'
    | 'color'
    | 'quantity'
    | 'unitPriceMinor'
    | 'lineTotalMinor'
  >[],
): boolean {
  if (draft.items.length !== existingItems.length) {
    return false;
  }

  const normalize = (
    items: readonly {
      productId: string;
      size: string;
      color: string;
      quantity: number;
      unitPriceMinor: number;
      lineTotalMinor: number;
    }[],
  ) =>
    [...items]
      .sort((a, b) => {
        const keyA = `${a.productId}::${a.size}::${a.color}`;
        const keyB = `${b.productId}::${b.size}::${b.color}`;
        return keyA.localeCompare(keyB);
      })
      .map(
        (item) =>
          `${item.productId}::${item.size}::${item.color}::${item.quantity}::${item.unitPriceMinor}::${item.lineTotalMinor}`,
      );

  const draftKeys = normalize(draft.items);
  const existingKeys = normalize(existingItems);

  return draftKeys.every((key, index) => key === existingKeys[index]);
}

export function generateOrderNumber(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ATL-${year}${month}${day}-${suffix}`;
}
