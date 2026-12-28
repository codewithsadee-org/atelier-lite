'use client';

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { CHECKOUT_KEY_STORAGE_KEY } from '@/components/checkout/checkout-view';
import { OrderDetailCard } from '@/components/orders/order-detail-card';
import { buttonVariants } from '@/components/ui/button';
import { useCart } from '@/features/cart/cart-context';
import type { OrderDetailDto } from '@/features/orders/types';

const CLEARED_ORDERS_STORAGE_KEY = 'atelier_cleared_order_ids_v1';
const MAX_CLEARED_ORDER_IDS = 50;

function hasOrderBeenCleared(orderId: string): boolean {
  try {
    const raw = window.localStorage.getItem(CLEARED_ORDERS_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.includes(orderId);
  } catch {
    return false;
  }
}

function markOrderCleared(orderId: string): void {
  try {
    const raw = window.localStorage.getItem(CLEARED_ORDERS_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const list: string[] = Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
    if (!list.includes(orderId)) {
      list.push(orderId);
    }
    const trimmed = list.slice(-MAX_CLEARED_ORDER_IDS);
    window.localStorage.setItem(
      CLEARED_ORDERS_STORAGE_KEY,
      JSON.stringify(trimmed),
    );
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

type CheckoutSuccessWatcherProps = {
  initialOrder: OrderDetailDto;
};

export function CheckoutSuccessWatcher({
  initialOrder,
}: CheckoutSuccessWatcherProps) {
  const [order, setOrder] = useState<OrderDetailDto>(initialOrder);
  const { consumePurchasedLines } = useCart();
  const clearedCartRef = useRef(false);

  const isSettling =
    order.status === 'pending_payment' || order.status === 'processing';
  const isPaid = order.status === 'paid' || order.status === 'demo_completed';
  const isFailed = order.status === 'payment_failed';
  const isCancelled = order.status === 'cancelled';

  useEffect(() => {
    if (!isPaid || clearedCartRef.current) {
      return;
    }
    clearedCartRef.current = true;

    if (hasOrderBeenCleared(order.id)) {
      return;
    }

    markOrderCleared(order.id);
    consumePurchasedLines(
      order.items.map((item) => ({
        productId: item.productId,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      })),
    );
    try {
      window.localStorage.removeItem(CHECKOUT_KEY_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, [consumePurchasedLines, isPaid, order.id, order.items]);

  useEffect(() => {
    if (!isSettling) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 10;

    const timer = window.setInterval(async () => {
      attempts += 1;
      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(order.id)}`,
          { cache: 'no-store' },
        );
        if (!response.ok || cancelled) return;
        const payload = (await response.json()) as { order?: OrderDetailDto };
        if (payload.order && !cancelled) {
          setOrder(payload.order);
          if (
            payload.order.status !== 'pending_payment' &&
            payload.order.status !== 'processing'
          ) {
            window.clearInterval(timer);
          }
        }
      } catch {
        // Keep polling until maxAttempts.
      }
      if (attempts >= maxAttempts) {
        window.clearInterval(timer);
      }
    }, 1500);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isSettling, order.id]);

  return (
    <section className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <header className='mb-10'>
        {isPaid ? (
          <>
            <div className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase'>
              <CheckCircle2
                aria-hidden='true'
                className='size-4 text-foreground'
              />
              {order.status === 'demo_completed'
                ? 'Demo order confirmed'
                : 'Payment confirmed'}
            </div>
            <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
              Thank you for your order
            </h1>
            <p className='mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
              Order{' '}
              <span className='font-mono text-foreground'>
                {order.orderNumber}
              </span>{' '}
              has been verified and saved to your Atelier account.
            </p>
          </>
        ) : isSettling ? (
          <>
            <div className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase'>
              <Clock
                aria-hidden='true'
                className='size-4 text-foreground'
              />
              Verifying payment
            </div>
            <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
              Confirming your payment
            </h1>
            <p className='mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
              We are waiting for Stripe webhook confirmation for order{' '}
              <span className='font-mono text-foreground'>
                {order.orderNumber}
              </span>
              . This page updates automatically once verified.
            </p>
          </>
        ) : isFailed ? (
          <>
            <div className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-destructive uppercase'>
              <AlertCircle
                aria-hidden='true'
                className='size-4'
              />
              Payment failed
            </div>
            <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
              Payment could not be completed
            </h1>
            <p className='mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
              {order.failureMessage ??
                'Your card was declined or payment failed. Your cart items have been preserved so you can try again.'}
            </p>
          </>
        ) : isCancelled ? (
          <>
            <div className='inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase'>
              <XCircle
                aria-hidden='true'
                className='size-4 text-foreground'
              />
              Payment cancelled
            </div>
            <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
              Order was cancelled
            </h1>
            <p className='mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground'>
              Order{' '}
              <span className='font-mono text-foreground'>
                {order.orderNumber}
              </span>{' '}
              was cancelled before payment completed.
            </p>
          </>
        ) : null}
      </header>

      <OrderDetailCard order={order} />

      <div className='mt-8 flex flex-wrap items-center gap-4'>
        {isFailed || isCancelled ? (
          <Link
            href='/checkout'
            className={buttonVariants({
              className:
                'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            Return to checkout
            <ArrowRight aria-hidden='true' />
          </Link>
        ) : (
          <Link
            href='/account/orders'
            className={buttonVariants({
              className:
                'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
            })}
          >
            View order history
            <ArrowRight aria-hidden='true' />
          </Link>
        )}
        <Link
          href='/shop'
          className={buttonVariants({
            variant: 'outline',
            className:
              'h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Continue shopping
        </Link>
      </div>
    </section>
  );
}
