import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { ProductGrid } from '@/components/products/product-grid';
import { buttonVariants } from '@/components/ui/button';
import { getFeaturedProducts } from '@/features/catalogue/helpers';

export default function Page() {
  const featuredProducts = getFeaturedProducts();

  return (
    <div className='mx-auto max-w-7xl px-6 sm:px-10 lg:px-16'>
      <section className='flex flex-col items-center px-2 py-20 text-center sm:py-24 lg:py-28'>
        <p className='text-xs font-medium tracking-[0.22em] text-accent-foreground uppercase'>
          Contemporary fashion
        </p>
        <h1 className='mt-6 font-heading text-6xl leading-[0.92] font-medium tracking-tight sm:text-7xl lg:text-9xl'>
          A study in <em className='block'>simplicity.</em>
        </h1>
        <p className='mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground sm:text-base'>
          Clean lines, soft neutrals, and simple silhouettes for the everyday
          wardrobe.
        </p>
        <Link
          href='/shop'
          className={buttonVariants({
            className:
              'mt-8 h-11 gap-3 rounded-none px-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Shop collection <ArrowUpRight aria-hidden='true' />
        </Link>
      </section>

      <section
        aria-labelledby='featured-heading'
        className='border-t border-border py-12 sm:py-16'
      >
        <div className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
          <div>
            <p className='text-xs font-medium tracking-[0.18em] text-accent-foreground uppercase'>
              Featured collection
            </p>
            <h2
              id='featured-heading'
              className='mt-2 font-heading text-4xl leading-none font-medium sm:text-5xl'
            >
              The first collection
            </h2>
          </div>
          <Link
            href='/shop'
            className='inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
          >
            View all pieces
            <ArrowUpRight
              aria-hidden='true'
              className='size-4'
            />
          </Link>
        </div>

        <div className='mt-8 sm:mt-10'>
          <ProductGrid
            products={featuredProducts}
            columns={4}
            headingLevel='h3'
          />
        </div>
      </section>

      <section
        aria-labelledby='about-heading'
        className='mx-auto max-w-xl border-t border-border py-16 text-center sm:py-24'
      >
        <h2
          id='about-heading'
          className='font-heading text-4xl leading-none font-medium sm:text-5xl'
        >
          About Atelier
        </h2>
        <p className='mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base'>
          Atelier is a fictional fashion label exploring how proportion and a
          quiet palette can shape the clothes we reach for every day.
        </p>
      </section>
    </div>
  );
}
