import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { requireAuthenticatedUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Checkout — Atelier',
  description: 'Review your cart and place a simulated Atelier demo order.',
};

export default async function CheckoutPage() {
  await requireAuthenticatedUser('/checkout');

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        <Link
          href='/cart'
          className='inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline'
        >
          <ArrowLeft
            aria-hidden='true'
            className='size-3.5'
          />
          Back to cart
        </Link>
        <p className='mt-4 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Demo checkout
        </p>
        <h1 className='mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Checkout
        </h1>
      </header>

      <div className='border border-border bg-card p-6 sm:p-10'>
        <p className='text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase'>
          Demonstration notice
        </p>
        <h2 className='mt-2 font-heading text-2xl font-medium text-foreground'>
          Simulated purchase — no payment collected
        </h2>
        <p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
          Your Clerk session is verified at the server boundary. Order
          persistence and demo order submission will be connected in Milestones
          5 and 6.
        </p>
        <Link
          href='/cart'
          className={buttonVariants({
            variant: 'outline',
            className:
              'mt-6 h-11 rounded-none px-5 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Return to cart
        </Link>
      </div>
    </section>
  );
}
