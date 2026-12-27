import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import {
  formatOrderDate,
  formatOrderStatus,
} from '@/components/orders/order-detail-card';
import { buttonVariants } from '@/components/ui/button';
import { listCustomerOrders } from '@/features/orders/service';
import { requireAuthenticatedUser } from '@/lib/auth';
import { formatMoney } from '@/lib/money';
import { parseOrderListQuery } from '@/lib/validation/orders';

export const metadata: Metadata = {
  title: 'Orders — Atelier',
  description: 'View your customer-specific Atelier demo order history.',
};

type AccountOrdersPageProps = {
  searchParams: Promise<{ page?: string }>;
};

export default async function AccountOrdersPage({
  searchParams,
}: AccountOrdersPageProps) {
  const { clerkUserId } = await requireAuthenticatedUser('/account/orders');
  const resolvedSearchParams = await searchParams;

  const queryParams = new URLSearchParams();
  if (resolvedSearchParams.page) {
    queryParams.set('page', resolvedSearchParams.page);
  }
  const { page, limit } = parseOrderListQuery(queryParams);
  const { items: orders, hasMore } = await listCustomerOrders(clerkUserId, {
    page,
    limit,
  });

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        <Link
          href='/account'
          className='inline-flex min-h-11 items-center gap-2 text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline'
        >
          <ArrowLeft
            aria-hidden='true'
            className='size-3.5'
          />
          Back to account
        </Link>
        <p className='mt-4 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Account
        </p>
        <h1 className='mt-2 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Orders
        </h1>
      </header>

      {orders.length === 0 ? (
        <div className='border border-border bg-card px-6 py-12 text-center sm:px-12'>
          <h2 className='font-heading text-2xl font-medium text-foreground'>
            {page > 1 ? 'No orders on this page' : 'No orders yet'}
          </h2>
          <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground'>
            {page > 1
              ? 'Return to the first page to view your recent demonstration orders.'
              : 'When you complete a simulated checkout, your demonstration orders will appear here.'}
          </p>
          <Link
            href={page > 1 ? '/account/orders' : '/shop'}
            className={buttonVariants({
              className:
                'mt-6 h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            {page > 1 ? 'Back to first page' : 'Browse collection'}
          </Link>
        </div>
      ) : (
        <div className='space-y-6'>
          <ul className='space-y-4'>
            {orders.map((order) => (
              <li
                key={order.id}
                className='border border-border bg-card transition-colors hover:border-foreground/40'
              >
                <Link
                  href={`/account/orders/${encodeURIComponent(order.id)}`}
                  className='flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6'
                >
                  <div>
                    <div className='flex flex-wrap items-center gap-3'>
                      <span className='font-mono text-sm font-medium text-foreground'>
                        {order.orderNumber}
                      </span>
                      <span className='border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium tracking-[0.12em] text-foreground uppercase'>
                        {formatOrderStatus(order.status)}
                      </span>
                    </div>
                    <p className='mt-2 text-xs text-muted-foreground'>
                      {formatOrderDate(order.createdAt)} · {order.itemCount}{' '}
                      {order.itemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>

                  <div className='flex items-center justify-between gap-4 sm:justify-end'>
                    <span className='font-heading text-xl font-medium text-foreground'>
                      {formatMoney(order.totalMinor, order.currency)}
                    </span>
                    <span className='inline-flex items-center gap-1 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase'>
                      Details
                      <ArrowRight
                        aria-hidden='true'
                        className='size-3.5'
                      />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {page > 1 || hasMore ? (
            <nav
              aria-label='Order history pagination'
              className='flex items-center justify-between border-t border-border pt-6'
            >
              <div>
                {page > 1 ? (
                  <Link
                    href={
                      page === 2
                        ? '/account/orders'
                        : `/account/orders?page=${page - 1}`
                    }
                    className={buttonVariants({
                      variant: 'outline',
                      className:
                        'h-11 rounded-none px-5 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
                    })}
                  >
                    <ArrowLeft aria-hidden='true' />
                    Previous
                  </Link>
                ) : null}
              </div>
              <span className='text-xs tracking-[0.14em] text-muted-foreground uppercase'>
                Page {page}
              </span>
              <div>
                {hasMore ? (
                  <Link
                    href={`/account/orders?page=${page + 1}`}
                    className={buttonVariants({
                      variant: 'outline',
                      className:
                        'h-11 rounded-none px-5 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
                    })}
                  >
                    Next
                    <ArrowRight aria-hidden='true' />
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      )}
    </section>
  );
}
