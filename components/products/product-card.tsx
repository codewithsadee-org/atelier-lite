import Image from 'next/image';
import Link from 'next/link';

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
  const Heading = headingLevel;

  return (
    <article className='group flex flex-col'>
      <Link
        href={`/products/${product.slug}`}
        className='flex flex-col focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring'
      >
        <div className='relative aspect-[3/4] w-full overflow-hidden border border-border bg-secondary'>
          <Image
            src={primaryImage.src}
            alt={primaryImage.alt}
            fill
            unoptimized
            sizes='(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
            className='object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
          />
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
          <p className='shrink-0 text-sm font-medium text-foreground'>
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
