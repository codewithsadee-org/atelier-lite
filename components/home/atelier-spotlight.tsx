import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/reveal';
import type { Product } from '@/features/catalogue/types';
import { formatMoney } from '@/lib/money';

type AtelierSpotlightProps = {
  products: readonly Product[];
};

export function AtelierSpotlight({ products }: AtelierSpotlightProps) {
  const [leadProduct, ...companionProducts] = products;

  if (!leadProduct) {
    return null;
  }

  return (
    <section
      aria-labelledby='spotlight-heading'
      className='py-14 sm:py-20 lg:py-24'
    >
      <Reveal className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-medium tracking-[0.2em] text-accent-foreground uppercase'>
            Atelier spotlight
          </p>
          <h2
            id='spotlight-heading'
            className='mt-2 font-heading text-4xl leading-none font-medium sm:text-5xl'
          >
            New arrivals &amp; essentials
          </h2>
        </div>
        <Link
          href='/shop'
          className='inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
        >
          Shop all pieces
          <ArrowUpRight
            aria-hidden='true'
            className='size-4'
          />
        </Link>
      </Reveal>

      <div className='mt-8 grid grid-cols-1 gap-8 sm:mt-10 lg:grid-cols-12 lg:gap-10'>
        <Reveal className='lg:col-span-6'>
          <article className='group flex h-full flex-col border border-border bg-card'>
            <Link
              href={`/products/${leadProduct.slug}`}
              className='relative block aspect-3/4 w-full overflow-hidden bg-secondary sm:aspect-4/5'
            >
              <Image
                src={leadProduct.images[0].src}
                alt={leadProduct.images[0].alt}
                fill
                sizes='(max-width: 1024px) 100vw, 50vw'
                className='object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
              />
            </Link>
            <div className='flex flex-1 flex-col justify-between p-6 sm:p-8'>
              <div>
                <p className='text-xs font-medium tracking-[0.18em] text-accent-foreground uppercase'>
                  {leadProduct.category}
                </p>
                <div className='mt-2 flex items-baseline justify-between gap-4'>
                  <h3 className='font-heading text-3xl font-medium text-foreground'>
                    <Link
                      href={`/products/${leadProduct.slug}`}
                      className='hover:underline underline-offset-4'
                    >
                      {leadProduct.name}
                    </Link>
                  </h3>
                  <span className='text-sm font-medium text-foreground tabular-nums'>
                    {formatMoney(leadProduct.priceMinor)}
                  </span>
                </div>
                <p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
                  {leadProduct.description}
                </p>
              </div>
              <div className='mt-6'>
                <Link
                  href={`/products/${leadProduct.slug}`}
                  className='inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
                >
                  View piece
                  <ArrowUpRight
                    aria-hidden='true'
                    className='size-3.5'
                  />
                </Link>
              </div>
            </div>
          </article>
        </Reveal>

        <StaggerGroup
          staggerDelay={0.08}
          className='flex flex-col justify-between divide-y divide-border border-y border-border lg:col-span-6'
        >
          {companionProducts.map((product) => (
            <StaggerItem
              key={product.id}
              className='flex-1'
            >
              <article className='group flex h-full items-center gap-5 py-6 sm:gap-6'>
                <Link
                  href={`/products/${product.slug}`}
                  className='relative aspect-3/4 w-24 shrink-0 overflow-hidden border border-border bg-secondary sm:w-28'
                >
                  <Image
                    src={product.images[0].src}
                    alt={product.images[0].alt}
                    fill
                    sizes='112px'
                    className='object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
                  />
                </Link>
                <div className='min-w-0 flex-1'>
                  <p className='text-[11px] font-medium tracking-[0.18em] text-accent-foreground uppercase'>
                    {product.category}
                  </p>
                  <div className='mt-1 flex items-baseline justify-between gap-3'>
                    <h3 className='font-heading text-2xl font-medium text-foreground'>
                      <Link
                        href={`/products/${product.slug}`}
                        className='hover:underline underline-offset-4'
                      >
                        {product.name}
                      </Link>
                    </h3>
                    <span className='shrink-0 text-sm font-medium text-foreground tabular-nums'>
                      {formatMoney(product.priceMinor)}
                    </span>
                  </div>
                  <p className='mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground'>
                    {product.description}
                  </p>
                  <Link
                    href={`/products/${product.slug}`}
                    className='mt-3 inline-flex items-center gap-1 text-xs font-medium tracking-[0.14em] text-foreground underline-offset-4 hover:text-accent-foreground hover:underline uppercase'
                  >
                    Explore
                    <ArrowUpRight
                      aria-hidden='true'
                      className='size-3.5'
                    />
                  </Link>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
