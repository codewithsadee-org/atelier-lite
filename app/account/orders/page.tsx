import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { requireAuthenticatedUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Orders — Atelier',
  description: 'View your customer-specific Atelier demo order history.',
};

export default async function AccountOrdersPage() {
  await requireAuthenticatedUser('/account/orders');

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        <Link
          href='/account'
          className='inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline'
        >
          <ArrowLeft
            aria-hidden='true'
            className='size-3.5'
          />
          Back to account
        </Link>
        <p className='mt-4 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Account
        </p>
        <h1 className='mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Orders
        </h1>
      </header>

      <div className='border border-border bg-card px-6 py-12 text-center sm:px-12'>
        <h2 className='font-heading text-2xl font-medium text-foreground'>
          No orders yet
        </h2>
        <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground'>
          Appwrite order persistence and live order history will be connected in
          Milestones 5 and 6.
        </p>
        <Link
          href='/shop'
          className={buttonVariants({
            className:
              'mt-6 h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Browse collection
        </Link>
      </div>
    </section>
  );
}
