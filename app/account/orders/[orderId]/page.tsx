import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { OrderDetailCard } from '@/components/orders/order-detail-card';
import { getCustomerOrderById } from '@/features/orders/service';
import { requireAuthenticatedUser } from '@/lib/auth';
import { orderIdParamSchema } from '@/lib/validation/orders';

export const metadata: Metadata = {
  title: 'Order details — Atelier',
  description: 'Review an individual Atelier demo order.',
};

type AccountOrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function AccountOrderDetailPage({
  params,
}: AccountOrderDetailPageProps) {
  const { orderId } = await params;
  const { clerkUserId } = await requireAuthenticatedUser(
    `/account/orders/${encodeURIComponent(orderId)}`,
  );

  const parsedId = orderIdParamSchema.safeParse(orderId);
  if (!parsedId.success) {
    notFound();
  }

  const order = await getCustomerOrderById(clerkUserId, parsedId.data);
  if (!order) {
    notFound();
  }

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        <Link
          href='/account/orders'
          className='inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline'
        >
          <ArrowLeft
            aria-hidden='true'
            className='size-3.5'
          />
          Back to orders
        </Link>
        <p className='mt-4 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Order details
        </p>
        <h1 className='mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          {order.orderNumber}
        </h1>
      </header>

      <OrderDetailCard order={order} />
    </section>
  );
}
