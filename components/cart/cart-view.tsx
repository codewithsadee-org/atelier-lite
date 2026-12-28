'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/features/cart/cart-context';
import { formatMoney } from '@/lib/money';

import { CartLineItem } from './cart-line-item';

export function CartView() {
  const {
    items,
    itemCount,
    subtotalMinor,
    isHydrated,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isHydrated) {
    return (
      <div
        aria-busy='true'
        aria-label='Loading cart'
        className='grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-12'
      >
        <span className='sr-only'>Loading cart…</span>
        <div className='divide-y divide-border border-y border-border'>
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className='flex gap-4 py-6 sm:gap-6'
            >
              <Skeleton className='aspect-3/4 w-20 shrink-0 sm:w-24' />
              <div className='flex flex-1 flex-col justify-between gap-4 sm:flex-row'>
                <div className='space-y-2.5'>
                  <Skeleton className='h-5 w-40' />
                  <Skeleton className='h-3.5 w-28' />
                  <Skeleton className='h-9 w-28' />
                </div>
                <Skeleton className='h-5 w-16' />
              </div>
            </div>
          ))}
        </div>

        <aside className='border border-border bg-card p-6 sm:p-8'>
          <Skeleton className='h-7 w-28' />
          <div className='mt-6 space-y-3 border-b border-border pb-6'>
            <div className='flex justify-between'>
              <Skeleton className='h-4 w-16' />
              <Skeleton className='h-4 w-10' />
            </div>
            <div className='flex justify-between'>
              <Skeleton className='h-4 w-20' />
              <Skeleton className='h-4 w-16' />
            </div>
          </div>
          <div className='mt-6 flex items-baseline justify-between'>
            <Skeleton className='h-3.5 w-32' />
            <Skeleton className='h-8 w-24' />
          </div>
          <Skeleton className='mt-6 h-12 w-full' />
          <Skeleton className='mt-3 h-11 w-full' />
        </aside>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className='border border-border bg-card px-6 py-14 text-center sm:px-12'>
        <h2 className='font-heading text-3xl font-medium text-foreground'>
          Your cart is empty
        </h2>
        <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground'>
          Explore the collection to select sizes and colours for your wardrobe.
        </p>
        <Link
          href='/shop'
          className={buttonVariants({
            className:
              'mt-8 h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Browse collection
          <ArrowRight aria-hidden='true' />
        </Link>
      </div>
    );
  }

  return (
    <div className='grid gap-10 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-12'>
      <div>
        <ul
          aria-label='Cart items'
          className='divide-y divide-border border-y border-border'
        >
          {items.map((item) => (
            <CartLineItem
              key={item.key}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </ul>
      </div>

      <aside
        aria-labelledby='cart-summary-heading'
        className='border border-border bg-card p-6 sm:p-8'
      >
        <h2
          id='cart-summary-heading'
          className='font-heading text-2xl font-medium text-foreground'
        >
          Summary
        </h2>

        <dl className='mt-6 space-y-3 border-b border-border pb-6 text-sm'>
          <div className='flex items-center justify-between'>
            <dt className='text-muted-foreground'>Items</dt>
            <dd className='font-medium text-foreground tabular-nums'>
              {itemCount}
            </dd>
          </div>
          <div className='flex items-center justify-between'>
            <dt className='text-muted-foreground'>Subtotal</dt>
            <dd className='font-medium text-foreground tabular-nums'>
              {formatMoney(subtotalMinor)}
            </dd>
          </div>
        </dl>

        <div className='mt-6 flex items-baseline justify-between'>
          <span className='text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'>
            Estimated total (USD)
          </span>
          <span className='font-heading text-3xl font-medium text-foreground tabular-nums'>
            {formatMoney(subtotalMinor)}
          </span>
        </div>

        <p className='mt-4 text-xs leading-relaxed text-muted-foreground'>
          Cart contents are stored locally in this browser. Checkout is a
          simulated demonstration — no payment is collected.
        </p>

        <div className='mt-6 flex flex-col gap-3'>
          <Link
            href='/checkout'
            className={buttonVariants({
              className:
                'h-12 w-full rounded-none text-xs tracking-[0.18em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            Proceed to checkout
            <ArrowRight aria-hidden='true' />
          </Link>

          <Link
            href='/shop'
            className={buttonVariants({
              variant: 'outline',
              className:
                'h-11 w-full rounded-none text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            Continue shopping
          </Link>
        </div>
      </aside>
    </div>
  );
}
