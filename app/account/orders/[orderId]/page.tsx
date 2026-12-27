import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { requireAuthenticatedUser } from '@/lib/auth';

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
  await requireAuthenticatedUser(
    `/account/orders/${encodeURIComponent(orderId)}`,
  );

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
          Order
        </p>
        <h1 className='mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Order details
        </h1>
      </header>

      <div className='border border-border bg-card px-6 py-10 text-sm leading-relaxed text-muted-foreground sm:px-10'>
        Ownership-checked order details backed by Appwrite TablesDB will be
        connected in Milestones 5 and 6.
      </div>
    </section>
  );
}
