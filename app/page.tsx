import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { ProductGrid } from '@/components/products/product-grid';
import { buttonVariants } from '@/components/ui/button';
import { getFeaturedProducts } from '@/features/catalogue/helpers';

export default function Page() {
  const featuredProducts = getFeaturedProducts();

  return (
    <>
      <section
        aria-labelledby='hero-heading'
        className='relative flex min-h-[72svh] w-full items-end overflow-hidden border-b border-border bg-secondary sm:min-h-[76svh] sm:items-center lg:min-h-[82svh]'
      >
        <Image
          src='/images/hero-campaign.jpg'
          alt='Atelier Collection 01 campaign featuring the Double-Faced Coat, Fine Rib Sweater, and Pleated Wide Trouser in a sunlit stone courtyard'
          fill
          priority
          sizes='100vw'
          className='object-cover object-[68%_20%] sm:object-[62%_20%] lg:object-center'
        />
        <div
          aria-hidden='true'
          className='absolute inset-0 bg-gradient-to-t from-foreground/75 via-foreground/30 to-foreground/5 sm:bg-gradient-to-r sm:from-foreground/65 sm:via-foreground/30 sm:to-transparent'
        />

        <div className='relative z-10 mx-auto w-full max-w-7xl px-6 py-12 sm:px-10 sm:py-20 lg:px-16'>
          <div className='max-w-lg text-background'>
            <p className='text-xs font-medium tracking-[0.24em] text-background/85 uppercase'>
              Collection 01
            </p>
            <h1
              id='hero-heading'
              className='mt-4 font-heading text-5xl leading-[0.95] font-medium tracking-tight sm:text-6xl lg:text-8xl'
            >
              A study in <em className='block'>simplicity.</em>
            </h1>
            <p className='mt-5 max-w-sm text-sm leading-relaxed text-background/90 sm:text-base'>
              Clean lines, soft neutrals, and simple silhouettes for the
              everyday wardrobe.
            </p>
            <Link
              href='/shop'
              className={buttonVariants({
                className:
                  'mt-8 h-11 gap-3 rounded-none border border-background bg-background px-6 text-foreground hover:bg-background/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-background motion-reduce:transition-none motion-reduce:active:translate-y-0',
              })}
            >
              Shop collection <ArrowUpRight aria-hidden='true' />
            </Link>
          </div>
        </div>
      </section>

      <div className='mx-auto max-w-7xl px-6 sm:px-10 lg:px-16'>
        <section
          aria-labelledby='featured-heading'
          className='py-12 sm:py-16 lg:py-20'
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
    </>
  );
}
