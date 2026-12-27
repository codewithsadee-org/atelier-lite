export const DEMO_ORDER_STATUS = 'demo_completed' as const;

export type OrderStatus = typeof DEMO_ORDER_STATUS;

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
