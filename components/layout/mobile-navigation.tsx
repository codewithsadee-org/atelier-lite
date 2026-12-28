'use client';

import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useId, useRef, useState } from 'react';

import { AuthNavItems } from '@/components/layout/auth-nav-items';
import { EDITORIAL_EASE } from '@/components/motion/reveal';
import { Button } from '@/components/ui/button';
import { useCart } from '@/features/cart/cart-context';

export function MobileNavigation({
  links,
}: {
  links: readonly { label: string; href: string }[];
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { itemCount, isHydrated } = useCart();
  const prefersReducedMotion = useReducedMotion();

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      className='md:hidden'
      onBlur={(event) => {
        if (open && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          closeMenu();
        }
      }}
    >
      <Button
        ref={triggerRef}
        type='button'
        variant='ghost'
        aria-controls={menuId}
        aria-expanded={open}
        className='h-11 rounded-none px-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:active:translate-y-0'
        onClick={() => setOpen(!open)}
      >
        {open ? 'Close' : 'Menu'}
        {open ? <X aria-hidden='true' /> : <Menu aria-hidden='true' />}
      </Button>
      <AnimatePresence>
        {open ? (
          <motion.nav
            id={menuId}
            aria-label='Main navigation'
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
            }
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            className='absolute inset-x-0 top-full z-20 border-y border-border bg-background px-6 py-3 shadow-sm sm:px-10'
          >
            <ul className='divide-y divide-border'>
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onNavigate={closeMenu}
                    className='flex min-h-11 items-center justify-between text-sm underline-offset-4 hover:underline'
                  >
                    <span>{label}</span>
                    {href === '/cart' && isHydrated && itemCount > 0 ? (
                      <span
                        aria-label={`${itemCount} ${itemCount === 1 ? 'item' : 'items'} in cart`}
                        className='inline-flex min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 py-0.5 text-[11px] leading-none font-medium text-background tabular-nums'
                      >
                        {itemCount}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
              <AuthNavItems
                variant='mobile'
                onNavigate={closeMenu}
              />
            </ul>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
