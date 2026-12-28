'use client';

import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';

import { EDITORIAL_EASE } from '@/components/motion/reveal';
import { useCart } from '@/features/cart/cart-context';

export function CartNavLink() {
  const { itemCount, isHydrated } = useCart();
  const prefersReducedMotion = useReducedMotion();

  return (
    <Link
      href='/cart'
      className='inline-flex min-h-11 items-center gap-1.5 underline-offset-4 hover:underline'
    >
      <span>Cart</span>
      <AnimatePresence mode='wait'>
        {isHydrated && itemCount > 0 ? (
          <motion.span
            key={itemCount}
            aria-label={`${itemCount} ${itemCount === 1 ? 'item' : 'items'} in cart`}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.85 }
            }
            animate={{ opacity: 1, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.85 }
            }
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
            className='inline-flex min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 py-0.5 text-[11px] leading-none font-medium text-background tabular-nums'
          >
            {itemCount}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </Link>
  );
}
