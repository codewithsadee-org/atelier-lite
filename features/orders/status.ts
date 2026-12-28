import {
  CANCELLED_ORDER_STATUS,
  DEMO_ORDER_STATUS,
  PAID_ORDER_STATUS,
  PAYMENT_FAILED_STATUS,
  PENDING_PAYMENT_STATUS,
  PROCESSING_PAYMENT_STATUS,
  type OrderStatus,
} from './types';

export type StripeWebhookTargetStatus =
  | typeof PROCESSING_PAYMENT_STATUS
  | typeof PAID_ORDER_STATUS
  | typeof PAYMENT_FAILED_STATUS
  | typeof CANCELLED_ORDER_STATUS;

const TERMINAL_STATUSES = new Set<string>([
  PAID_ORDER_STATUS,
  DEMO_ORDER_STATUS,
]);

export function resolveNextOrderStatus(
  currentStatus: string,
  targetStatus: StripeWebhookTargetStatus,
): { shouldUpdate: boolean; nextStatus: OrderStatus } {
  if (TERMINAL_STATUSES.has(currentStatus)) {
    return {
      shouldUpdate: false,
      nextStatus: currentStatus as OrderStatus,
    };
  }

  if (currentStatus === CANCELLED_ORDER_STATUS) {
    if (targetStatus === PAID_ORDER_STATUS) {
      return { shouldUpdate: true, nextStatus: PAID_ORDER_STATUS };
    }
    return { shouldUpdate: false, nextStatus: CANCELLED_ORDER_STATUS };
  }

  if (currentStatus === targetStatus) {
    return { shouldUpdate: false, nextStatus: targetStatus };
  }

  if (
    currentStatus === PENDING_PAYMENT_STATUS ||
    currentStatus === PROCESSING_PAYMENT_STATUS ||
    currentStatus === PAYMENT_FAILED_STATUS
  ) {
    return { shouldUpdate: true, nextStatus: targetStatus };
  }

  return { shouldUpdate: true, nextStatus: targetStatus };
}

export function verifyPaymentIntentMatchesOrder(
  order: { totalMinor: number; currency: string },
  paymentIntent: { amount: number; currency: string },
): { ok: true } | { ok: false; reason: string } {
  if (paymentIntent.amount !== order.totalMinor) {
    return {
      ok: false,
      reason: `PaymentIntent amount (${paymentIntent.amount}) does not match order total (${order.totalMinor}).`,
    };
  }

  if (paymentIntent.currency.toLowerCase() !== order.currency.toLowerCase()) {
    return {
      ok: false,
      reason: `PaymentIntent currency (${paymentIntent.currency}) does not match order currency (${order.currency}).`,
    };
  }

  return { ok: true };
}
