'use client';

import Link from 'next/link';

import { useCart } from '@/features/cart/cart-context';

export function CartNavLink() {
  const { itemCount, isHydrated } = useCart();

  return (
    <Link
      href='/cart'
      className='inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline'
    >
      <span>Cart</span>
      {isHydrated && itemCount > 0 ? (
        <span
          aria-label={`${itemCount} ${itemCount === 1 ? 'item' : 'items'} in cart`}
          className='inline-flex min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 py-0.5 text-[11px] leading-none font-medium text-background tabular-nums'
        >
          {itemCount}
        </span>
      ) : null}
    </Link>
  );
}
