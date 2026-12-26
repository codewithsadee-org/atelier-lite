import { cn } from 'cn';

import type { Product } from '@/features/catalogue/types';

import { ProductCard } from './product-card';

type ProductGridProps = {
  products: readonly Product[];
  columns?: 3 | 4;
  headingLevel?: 'h2' | 'h3';
};

export function ProductGrid({
  products,
  columns = 3,
  headingLevel = 'h2',
}: ProductGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2',
        columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3',
      )}
    >
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          headingLevel={headingLevel}
        />
      ))}
    </div>
  );
}
