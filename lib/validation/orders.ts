import { z } from 'zod';

import { MAX_CART_LINES } from '@/features/cart/types';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';

export const createOrderItemInputSchema = z.object({
  productId: z.string().trim().min(1).max(64),
  size: z.string().trim().min(1).max(32),
  color: z.string().trim().min(1).max(64),
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
});

export const createOrderRequestSchema = z.object({
  checkoutKey: z
    .string()
    .trim()
    .min(8, 'Checkout key must be at least 8 characters.')
    .max(128, 'Checkout key is too long.')
    .regex(/^[A-Za-z0-9_-]+$/, 'Checkout key contains invalid characters.'),
  items: z
    .array(createOrderItemInputSchema)
    .min(1, 'Cart must contain at least one item.')
    .max(MAX_CART_LINES, `Cart cannot exceed ${MAX_CART_LINES} items.`),
});

export const orderIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9._-]+$/, 'Invalid order identifier.');

export const DEFAULT_ORDER_PAGE_SIZE = 10;
export const MAX_ORDER_PAGE_SIZE = 50;

export function parseOrderListQuery(searchParams: URLSearchParams): {
  page: number;
  limit: number;
} {
  const rawPage = Number(searchParams.get('page'));
  const rawLimit = Number(searchParams.get('limit'));

  const page =
    Number.isInteger(rawPage) && rawPage >= 1 ? Math.min(rawPage, 1000) : 1;
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_ORDER_PAGE_SIZE)
      : DEFAULT_ORDER_PAGE_SIZE;

  return { page, limit };
}

export type CreateOrderItemInput = z.infer<typeof createOrderItemInputSchema>;
export type CreateOrderRequestInput = z.infer<typeof createOrderRequestSchema>;
