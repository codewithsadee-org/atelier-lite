import type { Metadata } from 'next';
import Link from 'next/link';

import { ProductFilters } from '@/components/products/product-filters';
import { ProductGrid } from '@/components/products/product-grid';
import { buttonVariants } from '@/components/ui/button';
import {
  filterAndSortProducts,
  isValidProductCategory,
  isValidSortOption,
} from '@/features/catalogue/helpers';
import type {
  ProductCategory,
  ProductSortOption,
} from '@/features/catalogue/types';

export const metadata: Metadata = {
  title: 'Shop — Atelier',
  description:
    'Browse the Atelier collection of outerwear, knitwear, shirting, trousers, and accessories.',
};

type ShopPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    category?: string | string[];
    sort?: string | string[];
  }>;
};

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '');
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;

  const query = firstParam(params.q);
  const rawCategory = firstParam(params.category);
  const rawSort = firstParam(params.sort);

  const category: ProductCategory | '' = isValidProductCategory(rawCategory)
    ? rawCategory
    : '';
  const sort: ProductSortOption = isValidSortOption(rawSort)
    ? rawSort
    : 'featured';

  const products = filterAndSortProducts({ query, category, sort });

  return (
    <div className='mx-auto max-w-7xl px-6 py-10 sm:px-10 sm:py-14 lg:px-16'>
      <header className='max-w-xl'>
        <p className='text-xs font-medium tracking-[0.22em] text-accent-foreground uppercase'>
          Collection 01
        </p>
        <h1 className='mt-3 font-heading text-5xl leading-none font-medium tracking-tight sm:text-6xl'>
          Shop
        </h1>
        <p className='mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base'>
          A focused wardrobe of coats, knitwear, shirting, tailored trousers,
          and everyday accessories in quiet neutral tones.
        </p>
      </header>

      <div className='mt-8 sm:mt-10'>
        <ProductFilters
          initialQuery={query}
          initialCategory={category}
          initialSort={sort}
          resultCount={products.length}
        />
      </div>

      <section
        aria-label='Products'
        className='mt-8 sm:mt-10'
      >
        {products.length > 0 ? (
          <ProductGrid
            products={products}
            columns={3}
            headingLevel='h2'
          />
        ) : (
          <div className='flex flex-col items-center border border-border bg-secondary px-6 py-14 text-center sm:px-10 sm:py-16'>
            <h2 className='font-heading text-3xl font-medium sm:text-4xl'>
              No matching pieces
            </h2>
            <p className='mt-3 max-w-md text-sm leading-relaxed text-muted-foreground'>
              Nothing in the current collection matched your search or category
              filter. Try clearing your filters to view all pieces.
            </p>
            <Link
              href='/shop'
              className={buttonVariants({
                className: 'mt-6 h-11 rounded-none px-5',
              })}
            >
              View all pieces
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
