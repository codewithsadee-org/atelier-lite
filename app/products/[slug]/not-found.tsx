import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';

export default function ProductNotFound() {
  return (
    <div className='mx-auto max-w-2xl px-6 py-20 text-center sm:px-10 sm:py-28'>
      <p className='text-xs font-medium tracking-[0.22em] text-accent-foreground uppercase'>
        Piece not found
      </p>
      <h1 className='mt-4 font-heading text-4xl leading-tight font-medium sm:text-5xl'>
        This piece is not in the collection.
      </h1>
      <p className='mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base'>
        The product link may be outdated or mistyped. Return to the shop to
        browse the available collection.
      </p>
      <Link
        href='/shop'
        className={buttonVariants({
          className: 'mt-8 h-11 rounded-none px-5',
        })}
      >
        Browse shop
      </Link>
    </div>
  );
}
