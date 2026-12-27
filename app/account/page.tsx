import { SignOutButton } from '@clerk/nextjs';
import { currentUser } from '@clerk/nextjs/server';
import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { formatOrderDate } from '@/components/orders/order-detail-card';
import { Button, buttonVariants } from '@/components/ui/button';
import { listCustomerOrders } from '@/features/orders/service';
import { requireAuthenticatedUser } from '@/lib/auth';
import { formatMoney } from '@/lib/money';

export const metadata: Metadata = {
  title: 'Account — Atelier',
  description: 'Manage your Atelier session and review your order history.',
};

export default async function AccountPage() {
  const { clerkUserId } = await requireAuthenticatedUser('/account');
  const [user, recentOrders] = await Promise.all([
    currentUser(),
    listCustomerOrders(clerkUserId, { page: 1, limit: 1 }).catch(() => ({
      items: [],
      page: 1,
      limit: 1,
      hasMore: false,
    })),
  ]);

  const latestOrder = recentOrders.items[0] ?? null;

  const primaryEmail =
    user?.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId,
    )?.emailAddress ?? user?.emailAddresses[0]?.emailAddress;

  const displayName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    primaryEmail ||
    'Atelier Customer';

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='border-b border-border pb-8'>
        <p className='text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Customer account
        </p>
        <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          {displayName}
        </h1>
        {primaryEmail ? (
          <p className='mt-2 text-sm text-muted-foreground'>{primaryEmail}</p>
        ) : null}
      </header>

      <div className='mt-10 grid gap-6 sm:grid-cols-2'>
        <div className='border border-border bg-card p-6 sm:p-8'>
          <h2 className='font-heading text-2xl font-medium text-foreground'>
            Order history
          </h2>
          {latestOrder ? (
            <p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
              Most recent order:{' '}
              <span className='font-mono text-foreground'>
                {latestOrder.orderNumber}
              </span>{' '}
              ({formatMoney(latestOrder.totalMinor, latestOrder.currency)}) on{' '}
              {formatOrderDate(latestOrder.createdAt)}.
            </p>
          ) : (
            <p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
              Review past demo orders and purchase-time item details scoped to
              your account.
            </p>
          )}
          <Link
            href='/account/orders'
            className={buttonVariants({
              className:
                'mt-6 h-11 rounded-none px-5 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            View orders
            <ArrowRight aria-hidden='true' />
          </Link>
        </div>

        <div className='border border-border bg-card p-6 sm:p-8'>
          <h2 className='font-heading text-2xl font-medium text-foreground'>
            Session
          </h2>
          <p className='mt-3 text-sm leading-relaxed text-muted-foreground'>
            You are signed in via Clerk. Signing out ends your session on this
            device while keeping your browser cart local.
          </p>
          <div className='mt-6'>
            <SignOutButton redirectUrl='/'>
              <Button
                type='button'
                variant='outline'
                className='h-11 rounded-none px-5 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0'
              >
                Sign out
              </Button>
            </SignOutButton>
          </div>
        </div>
      </div>
    </section>
  );
}
