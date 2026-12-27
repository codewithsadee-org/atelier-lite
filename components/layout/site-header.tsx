import Link from 'next/link';

import { AuthNavItems } from '@/components/layout/auth-nav-items';
import { CartNavLink } from '@/components/layout/cart-nav-link';
import { MobileNavigation } from '@/components/layout/mobile-navigation';

const navigation = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'Cart', href: '/cart' },
];

export function SiteHeader() {
  return (
    <header className='border-b'>
      <div className='relative mx-auto flex min-h-16 max-w-7xl items-center justify-between px-6 sm:px-10 lg:min-h-20 lg:px-16'>
        <Link
          href='/'
          className='font-heading text-3xl leading-none tracking-[0.16em] uppercase'
        >
          Atelier
        </Link>
        <nav
          aria-label='Main navigation'
          className='hidden md:block'
        >
          <ul className='flex items-center gap-8 text-sm'>
            {navigation.map(({ label, href }) => (
              <li key={href}>
                {href === '/cart' ? (
                  <CartNavLink />
                ) : (
                  <Link
                    href={href}
                    className='inline-flex min-h-11 items-center underline-offset-4 hover:underline'
                  >
                    {label}
                  </Link>
                )}
              </li>
            ))}
            <AuthNavItems variant='desktop' />
          </ul>
        </nav>
        <MobileNavigation links={navigation} />
      </div>
    </header>
  );
}
