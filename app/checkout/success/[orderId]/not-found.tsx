import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';

export default function CheckoutOrderNotFound() {
  return (
    <section className='mx-auto max-w-3xl px-6 py-20 text-center sm:px-10'>
      <p className='text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
        Order not found
      </p>
      <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground'>
        We could not find that order
      </h1>
      <p className='mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground'>
        This confirmation link may be invalid or belongs to a different account.
      </p>
      <div className='mt-8 flex flex-wrap justify-center gap-4'>
        <Link
          href='/account/orders'
          className={buttonVariants({
            className:
              'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          View your orders
        </Link>
        <Link
          href='/shop'
          className={buttonVariants({
            variant: 'outline',
            className:
              'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Browse collection
        </Link>
      </div>
    </section>
  );
}
