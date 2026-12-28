import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { CheckoutSuccessWatcher } from '@/components/checkout/checkout-success-watcher';
import { getCustomerOrderById } from '@/features/orders/service';
import { requireAuthenticatedUser } from '@/lib/auth';
import { orderIdParamSchema } from '@/lib/validation/orders';

export const metadata: Metadata = {
  title: 'Order status — Atelier',
  description: 'Server-verified payment confirmation for your Atelier order.',
};

type CheckoutSuccessPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function CheckoutSuccessPage({
  params,
}: CheckoutSuccessPageProps) {
  const { orderId } = await params;
  const { clerkUserId } = await requireAuthenticatedUser(
    `/checkout/success/${encodeURIComponent(orderId)}`,
  );

  const parsedId = orderIdParamSchema.safeParse(orderId);
  if (!parsedId.success) {
    notFound();
  }

  const order = await getCustomerOrderById(clerkUserId, parsedId.data);
  if (!order) {
    notFound();
  }

  return <CheckoutSuccessWatcher initialOrder={order} />;
}
