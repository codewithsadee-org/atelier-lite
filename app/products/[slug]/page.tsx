import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { ProductGallery } from '@/components/products/product-gallery';
import { ProductPurchasePanel } from '@/components/products/product-purchase-panel';
import { getAllProducts, getProductBySlug } from '@/features/catalogue/helpers';
import { formatMoney } from '@/lib/money';

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return getAllProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Piece not found — Atelier',
    };
  }

  return {
    title: `${product.name} — Atelier`,
    description: product.description,
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className='mx-auto max-w-7xl px-6 py-8 sm:px-10 sm:py-12 lg:px-16'>
      <nav
        aria-label='Breadcrumb'
        className='mb-6 sm:mb-8'
      >
        <Link
          href='/shop'
          className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground hover:text-foreground uppercase'
        >
          <ArrowLeft
            aria-hidden='true'
            className='size-3.5'
          />
          Back to shop
        </Link>
      </nav>

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12'>
        <div className='lg:col-span-7'>
          <ProductGallery images={product.images} />
        </div>

        <div className='flex flex-col lg:col-span-5'>
          <p className='text-xs font-medium tracking-[0.2em] text-accent-foreground uppercase'>
            {product.category}
          </p>
          <h1 className='mt-2 font-heading text-4xl leading-tight font-medium tracking-tight sm:text-5xl'>
            {product.name}
          </h1>
          <p className='mt-3 text-lg font-medium text-foreground'>
            {formatMoney(product.priceMinor)}
          </p>
          <p className='mt-5 border-y border-border py-5 text-sm leading-relaxed text-muted-foreground sm:text-base'>
            {product.description}
          </p>

          <div className='mt-6'>
            <ProductPurchasePanel product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
