import type { Metadata } from 'next';

import { CartView } from '@/components/cart/cart-view';

export const metadata: Metadata = {
  title: 'Cart — Atelier',
  description:
    'Review your selected pieces, sizes, colours, and quantities before demo checkout.',
};

export default function CartPage() {
  return (
    <section className='mx-auto max-w-7xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10 max-w-2xl'>
        <p className='text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Shopping bag
        </p>
        <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Cart
        </h1>
      </header>

      <CartView />
    </section>
  );
}
