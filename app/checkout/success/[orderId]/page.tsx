import { ArrowRight, CheckCircle2 } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { OrderDetailCard } from '@/components/orders/order-detail-card';
import { buttonVariants } from '@/components/ui/button';
import { getCustomerOrderById } from '@/features/orders/service';
import { requireAuthenticatedUser } from '@/lib/auth';
import { orderIdParamSchema } from '@/lib/validation/orders';

export const metadata: Metadata = {
  title: 'Order confirmed — Atelier',
  description: 'Confirmation details for your Atelier demonstration order.',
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

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        <div className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase'>
          <CheckCircle2
            aria-hidden='true'
            className='size-4 text-foreground'
          />
          Demo order confirmed
        </div>
        <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Thank you for your order
        </h1>
        <p className='mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
          Your simulated order{' '}
          <span className='font-mono text-foreground'>{order.orderNumber}</span>{' '}
          has been saved to your Atelier account. No payment was collected.
        </p>
      </header>

      <OrderDetailCard order={order} />

      <div className='mt-8 flex flex-wrap items-center gap-4'>
        <Link
          href='/account/orders'
          className={buttonVariants({
            className:
              'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          View order history
          <ArrowRight aria-hidden='true' />
        </Link>
        <Link
          href='/shop'
          className={buttonVariants({
            variant: 'outline',
            className:
              'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
