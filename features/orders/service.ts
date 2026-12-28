import 'server-only';

import { AppwriteException, ID, Query, type Models } from 'node-appwrite';
import type Stripe from 'stripe';

import { createTablesDBClient } from '@/lib/appwrite/server';
import { getStripeClient } from '@/lib/stripe/server';
import type { CreateOrderItemInput } from '@/lib/validation/orders';

import {
  doesDraftMatchOrderItems,
  generateOrderNumber,
  prepareOrderDraft,
} from './pricing';
import {
  resolveNextOrderStatus,
  verifyPaymentIntentMatchesOrder,
  type StripeWebhookTargetStatus,
} from './status';
import {
  CANCELLED_ORDER_STATUS,
  DEMO_ORDER_STATUS,
  PAID_ORDER_STATUS,
  PAYMENT_FAILED_STATUS,
  PENDING_PAYMENT_STATUS,
  PROCESSING_PAYMENT_STATUS,
  type OrderDetailDto,
  type OrderItemDto,
  type OrderListDto,
  type OrderSummaryDto,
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
  stripePaymentIntentId?: string | null;
  paidAt?: string | null;
  failureMessage?: string | null;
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

type StripeEventRow = Models.Row & {
  eventId: string;
  eventType: string;
  orderId?: string | null;
  processedAt: string;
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
    stripePaymentIntentId: row.stripePaymentIntentId ?? null,
    paidAt: row.paidAt ?? null,
    failureMessage: row.failureMessage ?? null,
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

async function findOrderByPaymentIntentId(
  paymentIntentId: string,
): Promise<OrderRow | null> {
  const { tablesDB, config } = createTablesDBClient();
  const result = await tablesDB.listRows<OrderRow>({
    databaseId: config.databaseId,
    tableId: config.ordersTableId,
    queries: [
      Query.equal('stripePaymentIntentId', paymentIntentId),
      Query.limit(1),
    ],
  });
  return result.rows[0] ?? null;
}

async function ensurePaymentIntentForOrder(
  orderRow: OrderRow,
): Promise<{ clientSecret: string | null; paymentIntentId: string; alreadyPaid: boolean }> {
  const stripe = getStripeClient();

  if (orderRow.status === PAID_ORDER_STATUS) {
    return {
      clientSecret: null,
      paymentIntentId: orderRow.stripePaymentIntentId ?? '',
      alreadyPaid: true,
    };
  }

  let canceledIntentId: string | null = null;

  if (orderRow.stripePaymentIntentId) {
    const existingPi = await stripe.paymentIntents.retrieve(
      orderRow.stripePaymentIntentId,
    );

    if (existingPi.status === 'succeeded') {
      return {
        clientSecret: null,
        paymentIntentId: existingPi.id,
        alreadyPaid: true,
      };
    }

    if (existingPi.status !== 'canceled' && existingPi.client_secret) {
      return {
        clientSecret: existingPi.client_secret,
        paymentIntentId: existingPi.id,
        alreadyPaid: false,
      };
    }

    if (existingPi.status === 'canceled') {
      canceledIntentId = existingPi.id;
    }
  }

  const idempotencyKey = canceledIntentId
    ? `pi_${orderRow.$id}_${orderRow.checkoutKey}_retry_${canceledIntentId}`
    : `pi_${orderRow.$id}_${orderRow.checkoutKey}`;

  const paymentIntent = await stripe.paymentIntents.create(
    {
      amount: orderRow.totalMinor,
      currency: orderRow.currency.toLowerCase(),
      description: `Atelier Lite order ${orderRow.orderNumber}`,
      metadata: {
        orderId: orderRow.$id,
        orderNumber: orderRow.orderNumber,
        clerkUserId: orderRow.clerkUserId,
        checkoutKey: orderRow.checkoutKey,
      },
    },
    {
      idempotencyKey,
    },
  );

  if (!paymentIntent.client_secret) {
    throw new Error('Stripe did not return a PaymentIntent client secret.');
  }

  const { tablesDB, config } = createTablesDBClient();
  const updateOrderData: Record<string, string | null> = {
    stripePaymentIntentId: paymentIntent.id,
  };
  if (canceledIntentId && orderRow.status === CANCELLED_ORDER_STATUS) {
    updateOrderData.status = PENDING_PAYMENT_STATUS;
    updateOrderData.failureMessage = null;
  }

  await tablesDB.updateRows<OrderRow>({
    databaseId: config.databaseId,
    tableId: config.ordersTableId,
    queries: [
      Query.equal('$id', orderRow.$id),
      Query.notEqual('status', PAID_ORDER_STATUS),
      Query.notEqual('status', DEMO_ORDER_STATUS),
    ],
    data: updateOrderData,
  });

  return {
    clientSecret: paymentIntent.client_secret,
    paymentIntentId: paymentIntent.id,
    alreadyPaid: false,
  };
}

export async function createOrReuseCheckoutPaymentIntent(params: {
  clerkUserId: string;
  checkoutKey: string;
  items: readonly CreateOrderItemInput[];
}): Promise<{
  order: OrderDetailDto;
  clientSecret: string | null;
  alreadyPaid: boolean;
  created: boolean;
}> {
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

    const pi = await ensurePaymentIntentForOrder(existing);
    return {
      order: {
        ...mapOrderSummary({
          ...existing,
          stripePaymentIntentId: pi.paymentIntentId || existing.stripePaymentIntentId,
        }),
        items: existingItems,
      },
      clientSecret: pi.clientSecret,
      alreadyPaid: pi.alreadyPaid,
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
        const pi = await ensurePaymentIntentForOrder(racedOrder);
        return {
          order: {
            ...mapOrderSummary({
              ...racedOrder,
              stripePaymentIntentId:
                pi.paymentIntentId || racedOrder.stripePaymentIntentId,
            }),
            items: racedItems,
          },
          clientSecret: pi.clientSecret,
          alreadyPaid: pi.alreadyPaid,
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

  const createdRow = await tablesDB.getRow<OrderRow>({
    databaseId: config.databaseId,
    tableId: config.ordersTableId,
    rowId: orderId,
  });

  const pi = await ensurePaymentIntentForOrder(createdRow);
  const persistedOrder = await getCustomerOrderById(clerkUserId, orderId);
  if (!persistedOrder) {
    throw new Error('Order could not be loaded after commit.');
  }

  return {
    order: persistedOrder,
    clientSecret: pi.clientSecret,
    alreadyPaid: pi.alreadyPaid,
    created: true,
  };
}

function mapStripeEventTypeToTargetStatus(
  eventType: string,
): StripeWebhookTargetStatus | null {
  switch (eventType) {
    case 'payment_intent.succeeded':
      return PAID_ORDER_STATUS;
    case 'payment_intent.processing':
      return PROCESSING_PAYMENT_STATUS;
    case 'payment_intent.payment_failed':
      return PAYMENT_FAILED_STATUS;
    case 'payment_intent.canceled':
      return CANCELLED_ORDER_STATUS;
    default:
      return null;
  }
}

export async function processStripePaymentIntentWebhook(event: Stripe.Event): Promise<{
  duplicate: boolean;
  handled: boolean;
  orderId: string | null;
  status: string | null;
}> {
  const targetStatus = mapStripeEventTypeToTargetStatus(event.type);
  if (!targetStatus) {
    return { duplicate: false, handled: false, orderId: null, status: null };
  }

  const paymentIntent = event.data.object as Stripe.PaymentIntent;
  const { tablesDB, config } = createTablesDBClient();

  let orderRow = await findOrderByPaymentIntentId(paymentIntent.id);
  if (!orderRow && paymentIntent.metadata?.orderId) {
    try {
      const candidate = await tablesDB.getRow<OrderRow>({
        databaseId: config.databaseId,
        tableId: config.ordersTableId,
        rowId: paymentIntent.metadata.orderId,
      });
      if (
        !candidate.stripePaymentIntentId ||
        candidate.stripePaymentIntentId === paymentIntent.id
      ) {
        orderRow = candidate;
      }
    } catch (error) {
      if (!(error instanceof AppwriteException && error.code === 404)) {
        throw error;
      }
    }
  }

  if (orderRow && targetStatus === PAID_ORDER_STATUS) {
    const verification = verifyPaymentIntentMatchesOrder(orderRow, {
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
    });
    if (!verification.ok) {
      console.error(
        `Stripe webhook amount/currency mismatch for order ${orderRow.$id}: ${verification.reason}`,
      );
      return {
        duplicate: false,
        handled: false,
        orderId: orderRow.$id,
        status: orderRow.status,
      };
    }
  }

  const transition = orderRow
    ? resolveNextOrderStatus(orderRow.status, targetStatus)
    : null;

  const updateData: Record<string, string | null> | null =
    orderRow && transition?.shouldUpdate
      ? {
          status: transition.nextStatus,
          stripePaymentIntentId: paymentIntent.id,
          ...(transition.nextStatus === PAID_ORDER_STATUS
            ? { paidAt: new Date().toISOString(), failureMessage: null }
            : transition.nextStatus === PAYMENT_FAILED_STATUS
              ? {
                  failureMessage: (
                    paymentIntent.last_payment_error?.message ??
                    'Payment failed. Please try another payment method.'
                  ).slice(0, 500),
                }
              : transition.nextStatus === PROCESSING_PAYMENT_STATUS
                ? { failureMessage: null }
                : {}),
        }
      : null;

  // Record the Stripe event and conditionally update the order atomically so
  // transient DB failures roll back (allowing Stripe retries) and late
  // non-paid events can never overwrite a paid/terminal order.
  const transaction = await tablesDB.createTransaction();
  let committed = false;

  try {
    await tablesDB.createRow<StripeEventRow>({
      databaseId: config.databaseId,
      tableId: config.stripeEventsTableId,
      rowId: ID.unique(),
      transactionId: transaction.$id,
      data: {
        eventId: event.id,
        eventType: event.type,
        orderId: orderRow?.$id ?? null,
        processedAt: new Date().toISOString(),
      },
    });

    if (orderRow && transition?.shouldUpdate && updateData) {
      const updateQueries = [
        Query.equal('$id', orderRow.$id),
        Query.notEqual('status', PAID_ORDER_STATUS),
        Query.notEqual('status', DEMO_ORDER_STATUS),
      ];
      if (transition.nextStatus !== PAID_ORDER_STATUS) {
        updateQueries.push(Query.notEqual('status', CANCELLED_ORDER_STATUS));
        if (orderRow.stripePaymentIntentId) {
          updateQueries.push(
            Query.equal('stripePaymentIntentId', paymentIntent.id),
          );
        }
      }

      await tablesDB.updateRows<OrderRow>({
        databaseId: config.databaseId,
        tableId: config.ordersTableId,
        queries: updateQueries,
        data: updateData,
        transactionId: transaction.$id,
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
      const existingEvent = await tablesDB.listRows<StripeEventRow>({
        databaseId: config.databaseId,
        tableId: config.stripeEventsTableId,
        queries: [Query.equal('eventId', event.id), Query.limit(1)],
      });
      if (existingEvent.rows.length > 0) {
        return {
          duplicate: true,
          handled: true,
          orderId: orderRow?.$id ?? null,
          status: orderRow?.status ?? null,
        };
      }
    }

    throw error;
  }

  if (!orderRow) {
    return { duplicate: false, handled: false, orderId: null, status: null };
  }

  return {
    duplicate: false,
    handled: true,
    orderId: orderRow.$id,
    status: transition?.shouldUpdate ? transition.nextStatus : orderRow.status,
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
