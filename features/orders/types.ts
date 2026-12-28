export const DEMO_ORDER_STATUS = 'demo_completed' as const;
export const PENDING_PAYMENT_STATUS = 'pending_payment' as const;
export const PROCESSING_PAYMENT_STATUS = 'processing' as const;
export const PAID_ORDER_STATUS = 'paid' as const;
export const PAYMENT_FAILED_STATUS = 'payment_failed' as const;
export const CANCELLED_ORDER_STATUS = 'cancelled' as const;

export const ORDER_STATUSES = [
  PENDING_PAYMENT_STATUS,
  PROCESSING_PAYMENT_STATUS,
  PAID_ORDER_STATUS,
  PAYMENT_FAILED_STATUS,
  CANCELLED_ORDER_STATUS,
  DEMO_ORDER_STATUS,
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderItemDto = {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
};

export type OrderSummaryDto = {
  id: string;
  orderNumber: string;
  currency: string;
  subtotalMinor: number;
  totalMinor: number;
  itemCount: number;
  status: string;
  createdAt: string;
  stripePaymentIntentId?: string | null;
  paidAt?: string | null;
  failureMessage?: string | null;
};

export type OrderDetailDto = OrderSummaryDto & {
  items: OrderItemDto[];
};

export type OrderListDto = {
  items: OrderSummaryDto[];
  page: number;
  limit: number;
  hasMore: boolean;
};
