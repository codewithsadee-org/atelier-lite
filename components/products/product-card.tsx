'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

import type { Product } from '@/features/catalogue/types';
import { formatMoney } from '@/lib/money';

type ProductCardProps = {
  product: Product;
  headingLevel?: 'h2' | 'h3';
};

export function ProductCard({
  product,
  headingLevel = 'h2',
}: ProductCardProps) {
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];
  const Heading = headingLevel;
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <article className='group flex flex-col'>
      <Link
        href={`/products/${product.slug}`}
        className='flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
      >
        <div className='relative aspect-[3/4] w-full overflow-hidden border border-border bg-secondary'>
          {!isLoaded ? (
            <div
              aria-hidden='true'
              className='atelier-skeleton absolute inset-0'
            />
          ) : null}
          <Image
            src={primaryImage.src}
            alt={primaryImage.alt}
            fill
            sizes='(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
            onLoad={() => setIsLoaded(true)}
            className={`object-cover object-top transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
          {secondaryImage ? (
            <Image
              src={secondaryImage.src}
              alt=''
              aria-hidden='true'
              fill
              sizes='(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
              className='pointer-events-none object-cover object-top opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:scale-100'
            />
          ) : null}
        </div>
        <div className='mt-3 flex items-baseline justify-between gap-3'>
          <div className='min-w-0'>
            <p className='text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase'>
              {product.category}
            </p>
            <Heading className='mt-1 font-heading text-2xl leading-tight font-medium text-foreground group-hover:underline group-hover:underline-offset-4'>
              {product.name}
            </Heading>
          </div>
          <p className='shrink-0 text-sm font-medium text-foreground tabular-nums'>
            {formatMoney(product.priceMinor)}
          </p>
        </div>
        <p className='mt-1 text-xs text-muted-foreground'>
          {product.availableColors.join(' · ')}
        </p>
      </Link>
    </article>
  );
}
