import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { CheckoutView } from '@/components/checkout/checkout-view';
import { requireAuthenticatedUser } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Checkout — Atelier',
  description: 'Review your cart and place a simulated Atelier demo order.',
};

export default async function CheckoutPage() {
  await requireAuthenticatedUser('/checkout');

  return (
    <section className='mx-auto max-w-5xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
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

      <CheckoutView />
    </section>
  );
}
