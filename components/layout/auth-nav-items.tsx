'use client';

import { Show, SignOutButton } from '@clerk/nextjs';
import Link from 'next/link';

type AuthNavItemsProps = {
  variant: 'desktop' | 'mobile';
  onNavigate?: () => void;
};

export function AuthNavItems({ variant, onNavigate }: AuthNavItemsProps) {
  if (variant === 'desktop') {
    return (
      <>
        <Show when='signed-out'>
          <li>
            <Link
              href='/sign-in'
              className='inline-flex min-h-11 items-center underline-offset-4 hover:underline'
            >
              Sign in
            </Link>
          </li>
        </Show>

        <Show when='signed-in'>
          <li>
            <Link
              href='/account'
              className='inline-flex min-h-11 items-center underline-offset-4 hover:underline'
            >
              Account
            </Link>
          </li>
          <li>
            <Link
              href='/account/orders'
              className='inline-flex min-h-11 items-center underline-offset-4 hover:underline'
            >
              Orders
            </Link>
          </li>
          <li>
            <SignOutButton redirectUrl='/'>
              <button
                type='button'
                className='inline-flex min-h-11 cursor-pointer items-center text-muted-foreground underline-offset-4 hover:text-foreground hover:underline'
              >
                Sign out
              </button>
            </SignOutButton>
          </li>
        </Show>
      </>
    );
  }

  return (
    <>
      <Show when='signed-out'>
        <li>
          <Link
            href='/sign-in'
            onNavigate={onNavigate}
            className='flex min-h-11 items-center text-sm underline-offset-4 hover:underline'
          >
            Sign in
          </Link>
        </li>
      </Show>

      <Show when='signed-in'>
        <li>
          <Link
            href='/account'
            onNavigate={onNavigate}
            className='flex min-h-11 items-center text-sm underline-offset-4 hover:underline'
          >
            Account
          </Link>
        </li>
        <li>
          <Link
            href='/account/orders'
            onNavigate={onNavigate}
            className='flex min-h-11 items-center text-sm underline-offset-4 hover:underline'
          >
            Orders
          </Link>
        </li>
        <li>
          <SignOutButton redirectUrl='/'>
            <button
              type='button'
              onClick={onNavigate}
              className='flex min-h-11 w-full cursor-pointer items-center text-left text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline'
            >
              Sign out
            </button>
          </SignOutButton>
        </li>
      </Show>
    </>
  );
}
