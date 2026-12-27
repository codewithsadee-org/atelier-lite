import 'server-only';

import { AppwriteException, ID, Query, type Models } from 'node-appwrite';

import { createTablesDBClient } from '@/lib/appwrite/server';
import type { CreateOrderItemInput } from '@/lib/validation/orders';

import {
  doesDraftMatchOrderItems,
  generateOrderNumber,
  prepareOrderDraft,
} from './pricing';
import type {
  OrderDetailDto,
  OrderItemDto,
  OrderListDto,
  OrderSummaryDto,
} from './types';

type OrderRow = Models.Row & {
  clerkUserId: string;
  orderNumber: string;
  checkoutKey: string;
  currency: string;
  subtotalMinor: number;
  totalMinor: number;
  itemCount: number;
  status: string;
};

type OrderItemRow = Models.Row & {
  orderId: string;
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrderValidationError';
  }
}

export class OrderConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OrderConflictError';
  }
}

function mapOrderSummary(row: OrderRow): OrderSummaryDto {
  return {
    id: row.$id,
    orderNumber: row.orderNumber,
    currency: row.currency,
    subtotalMinor: row.subtotalMinor,
    totalMinor: row.totalMinor,
    itemCount: row.itemCount,
    status: row.status,
    createdAt: row.$createdAt,
  };
}

function mapOrderItem(row: OrderItemRow): OrderItemDto {
  return {
    id: row.$id,
    orderId: row.orderId,
    productId: row.productId,
    productName: row.productName,
    size: row.size,
    color: row.color,
    quantity: row.quantity,
    unitPriceMinor: row.unitPriceMinor,
    lineTotalMinor: row.lineTotalMinor,
  };
}

async function fetchOrderItems(orderId: string): Promise<OrderItemDto[]> {
  const { tablesDB, config } = createTablesDBClient();
  const result = await tablesDB.listRows<OrderItemRow>({
    databaseId: config.databaseId,
    tableId: config.orderItemsTableId,
    queries: [Query.equal('orderId', orderId), Query.limit(100)],
  });
  return result.rows.map(mapOrderItem);
}

async function findOrderByCheckoutKey(
  checkoutKey: string,
): Promise<OrderRow | null> {
  const { tablesDB, config } = createTablesDBClient();
  const result = await tablesDB.listRows<OrderRow>({
    databaseId: config.databaseId,
    tableId: config.ordersTableId,
    queries: [Query.equal('checkoutKey', checkoutKey), Query.limit(1)],
  });
  return result.rows[0] ?? null;
}

export async function createDemoOrder(params: {
  clerkUserId: string;
  checkoutKey: string;
  items: readonly CreateOrderItemInput[];
}): Promise<{ order: OrderDetailDto; created: boolean }> {
  const { clerkUserId, checkoutKey, items } = params;

  const prepared = prepareOrderDraft(items);
  if (!prepared.ok) {
    throw new OrderValidationError(prepared.error);
  }

  const { draft } = prepared;

  const existing = await findOrderByCheckoutKey(checkoutKey);
  if (existing) {
    if (existing.clerkUserId !== clerkUserId) {
      throw new OrderConflictError(
        'Checkout key has already been used for another session.',
      );
    }

    const existingItems = await fetchOrderItems(existing.$id);
    if (!doesDraftMatchOrderItems(draft, existingItems)) {
      throw new OrderConflictError(
        'Checkout key conflicts with a different cart payload.',
      );
    }

    return {
      order: {
        ...mapOrderSummary(existing),
        items: existingItems,
      },
      created: false,
    };
  }

  const { tablesDB, config } = createTablesDBClient();
  const orderId = ID.unique();
  const orderNumber = generateOrderNumber();

  const transaction = await tablesDB.createTransaction();
  let committed = false;

  try {
    await tablesDB.createRow<OrderRow>({
      databaseId: config.databaseId,
      tableId: config.ordersTableId,
      rowId: orderId,
      transactionId: transaction.$id,
      data: {
        clerkUserId,
        orderNumber,
        checkoutKey,
        currency: draft.currency,
        subtotalMinor: draft.subtotalMinor,
        totalMinor: draft.totalMinor,
        itemCount: draft.itemCount,
        status: draft.status,
      },
    });

    for (const item of draft.items) {
      await tablesDB.createRow<OrderItemRow>({
        databaseId: config.databaseId,
        tableId: config.orderItemsTableId,
        rowId: ID.unique(),
        transactionId: transaction.$id,
        data: {
          orderId,
          productId: item.productId,
          productName: item.productName,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPriceMinor: item.unitPriceMinor,
          lineTotalMinor: item.lineTotalMinor,
        },
      });
    }

    await tablesDB.updateTransaction({
      transactionId: transaction.$id,
      commit: true,
    });
    committed = true;
  } catch (error) {
    if (!committed) {
      try {
        await tablesDB.updateTransaction({
          transactionId: transaction.$id,
          rollback: true,
        });
      } catch {
        // Best-effort rollback if the transaction already closed.
      }
    }

    if (error instanceof AppwriteException && error.code === 409) {
      const racedOrder = await findOrderByCheckoutKey(checkoutKey);
      if (racedOrder && racedOrder.clerkUserId === clerkUserId) {
        const racedItems = await fetchOrderItems(racedOrder.$id);
        if (!doesDraftMatchOrderItems(draft, racedItems)) {
          throw new OrderConflictError(
            'Checkout key conflicts with a different cart payload.',
          );
        }
        return {
          order: {
            ...mapOrderSummary(racedOrder),
            items: racedItems,
          },
          created: false,
        };
      }
      if (racedOrder) {
        throw new OrderConflictError(
          'Checkout key has already been used for another session.',
        );
      }
    }

    throw error;
  }

  const persistedOrder = await getCustomerOrderById(clerkUserId, orderId);
  if (!persistedOrder) {
    throw new Error('Order could not be loaded after commit.');
  }

  return {
    order: persistedOrder,
    created: true,
  };
}

export async function listCustomerOrders(
  clerkUserId: string,
  options: { page?: number; limit?: number } = {},
): Promise<OrderListDto> {
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const limit = Math.min(50, Math.max(1, Math.floor(options.limit ?? 10)));
  const offset = (page - 1) * limit;

  const { tablesDB, config } = createTablesDBClient();
  const result = await tablesDB.listRows<OrderRow>({
    databaseId: config.databaseId,
    tableId: config.ordersTableId,
    queries: [
      Query.equal('clerkUserId', clerkUserId),
      Query.orderDesc('$createdAt'),
      Query.orderDesc('$id'),
      Query.limit(limit + 1),
      Query.offset(offset),
    ],
  });

  const hasMore = result.rows.length > limit;
  const items = result.rows.slice(0, limit).map(mapOrderSummary);

  return {
    items,
    page,
    limit,
    hasMore,
  };
}

export async function getCustomerOrderById(
  clerkUserId: string,
  orderId: string,
): Promise<OrderDetailDto | null> {
  const { tablesDB, config } = createTablesDBClient();

  let row: OrderRow;
  try {
    row = await tablesDB.getRow<OrderRow>({
      databaseId: config.databaseId,
      tableId: config.ordersTableId,
      rowId: orderId,
    });
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 404) {
      return null;
    }
    throw error;
  }

  if (row.clerkUserId !== clerkUserId) {
    return null;
  }

  const items = await fetchOrderItems(row.$id);
  return {
    ...mapOrderSummary(row),
    items,
  };
}
