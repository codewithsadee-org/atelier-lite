'use client';

import { ArrowRight, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useRef, useState } from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/features/cart/cart-context';
import { formatMoney } from '@/lib/money';

const CHECKOUT_KEY_STORAGE_KEY = 'atelier_checkout_key_v1';

type StoredCheckoutKey = {
  signature: string;
  key: string;
};

function generateCheckoutKey(): string {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return `chk_${crypto.randomUUID().replaceAll('-', '')}`;
  }
  return `chk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function readStoredCheckoutKey():
  | { available: true; value: StoredCheckoutKey | null }
  | { available: false } {
  try {
    const raw = window.localStorage.getItem(CHECKOUT_KEY_STORAGE_KEY);
    if (!raw) return { available: true, value: null };
    const parsed = JSON.parse(raw) as Partial<StoredCheckoutKey>;
    if (
      typeof parsed?.signature === 'string' &&
      typeof parsed?.key === 'string' &&
      parsed.key.length >= 8
    ) {
      return {
        available: true,
        value: { signature: parsed.signature, key: parsed.key },
      };
    }
    return { available: true, value: null };
  } catch {
    return { available: false };
  }
}

function writeStoredCheckoutKey(entry: StoredCheckoutKey | null): boolean {
  try {
    if (!entry) {
      window.localStorage.removeItem(CHECKOUT_KEY_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        CHECKOUT_KEY_STORAGE_KEY,
        JSON.stringify(entry),
      );
    }
    return true;
  } catch {
    return false;
  }
}

export function CheckoutView() {
  const router = useRouter();
  const {
    lines,
    items,
    itemCount,
    subtotalMinor,
    isHydrated,
    consumePurchasedLines,
  } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cartSignature = useMemo(
    () =>
      [...lines]
        .map(
          (line) =>
            `${line.productId}::${line.size}::${line.color}::${line.quantity}`,
        )
        .sort()
        .join('|'),
    [lines],
  );

  const keyStateRef = useRef<StoredCheckoutKey | null>(null);
  const storagePersistedRef = useRef(true);

  function getCheckoutKeyForCurrentCart(): string {
    const stored = readStoredCheckoutKey();
    if (stored.available && storagePersistedRef.current) {
      if (stored.value && stored.value.signature === cartSignature) {
        keyStateRef.current = stored.value;
        return stored.value.key;
      }
    } else if (
      keyStateRef.current &&
      keyStateRef.current.signature === cartSignature
    ) {
      return keyStateRef.current.key;
    }

    const nextEntry: StoredCheckoutKey = {
      signature: cartSignature,
      key: generateCheckoutKey(),
    };
    keyStateRef.current = nextEntry;
    storagePersistedRef.current = writeStoredCheckoutKey(nextEntry);
    return nextEntry.key;
  }

  function clearStoredCheckoutKey() {
    keyStateRef.current = null;
    storagePersistedRef.current = writeStoredCheckoutKey(null);
  }

  async function handlePlaceDemoOrder() {
    if (isSubmitting || isRedirecting || lines.length === 0) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const checkoutKey = getCheckoutKeyForCurrentCart();
    const submittedItems = lines.map(
      ({ productId, size, color, quantity }) => ({
        productId,
        size,
        color,
        quantity,
      }),
    );

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          checkoutKey,
          items: submittedItems,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        order?: { id?: string };
        error?: string;
      } | null;

      if (!response.ok || !payload?.order?.id) {
        if (response.status === 409) {
          clearStoredCheckoutKey();
        }
        setErrorMessage(
          payload?.error ??
            'Unable to place your demo order right now. Your cart has been preserved.',
        );
        setIsSubmitting(false);
        return;
      }

      setIsRedirecting(true);
      clearStoredCheckoutKey();
      consumePurchasedLines(submittedItems);
      router.replace(
        `/checkout/success/${encodeURIComponent(payload.order.id)}`,
      );
    } catch {
      setErrorMessage(
        'Network error while placing your demo order. Your cart has been preserved — please try again.',
      );
      setIsSubmitting(false);
    }
  }

  if (isRedirecting) {
    return (
      <div
        aria-busy='true'
        className='border border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground'
      >
        Order confirmed — redirecting to your receipt...
      </div>
    );
  }

  if (!isHydrated) {
    return (
      <div
        aria-busy='true'
        aria-label='Loading checkout'
        className='grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start'
      >
        <span className='sr-only'>Loading checkout…</span>
        <div className='space-y-6'>
          <div className='border border-border bg-card p-6'>
            <Skeleton className='h-4 w-60' />
            <Skeleton className='mt-3 h-4 w-full max-w-lg' />
            <Skeleton className='mt-2 h-4 w-3/4 max-w-md' />
          </div>
          <div className='border border-border bg-card'>
            <div className='flex items-center justify-between border-b border-border px-6 py-4'>
              <Skeleton className='h-6 w-32' />
              <Skeleton className='h-3.5 w-16' />
            </div>
            <div className='divide-y divide-border'>
              {Array.from({ length: 2 }).map((_, index) => (
                <div
                  key={index}
                  className='flex gap-4 px-6 py-5 sm:gap-5'
                >
                  <Skeleton className='aspect-3/4 w-16 shrink-0 sm:w-20' />
                  <div className='flex flex-1 flex-col justify-between gap-2 sm:flex-row'>
                    <div className='space-y-2'>
                      <Skeleton className='h-5 w-40' />
                      <Skeleton className='h-3.5 w-32' />
                    </div>
                    <Skeleton className='h-4 w-16' />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <aside className='border border-border bg-card p-6 sm:p-8'>
          <Skeleton className='h-7 w-28' />
          <div className='mt-6 space-y-3 border-b border-border pb-6'>
            <div className='flex justify-between'>
              <Skeleton className='h-4 w-20' />
              <Skeleton className='h-4 w-16' />
            </div>
            <div className='flex justify-between'>
              <Skeleton className='h-4 w-20' />
              <Skeleton className='h-4 w-28' />
            </div>
          </div>
          <div className='mt-6 flex items-baseline justify-between'>
            <Skeleton className='h-3.5 w-28' />
            <Skeleton className='h-7 w-24' />
          </div>
          <Skeleton className='mt-6 h-12 w-full' />
        </aside>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className='border border-border bg-card px-6 py-14 text-center sm:px-12'>
        <h2 className='font-heading text-2xl font-medium text-foreground'>
          Your cart is empty
        </h2>
        <p className='mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground'>
          Add pieces from the collection before proceeding to simulated
          checkout.
        </p>
        <Link
          href='/shop'
          className={buttonVariants({
            className:
              'mt-6 h-11 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
          })}
        >
          Browse collection
          <ArrowRight aria-hidden='true' />
        </Link>
      </div>
    );
  }

  return (
    <div className='grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start'>
      <div className='space-y-6'>
        <div className='border border-border bg-card p-6'>
          <div className='flex items-start gap-3'>
            <ShieldCheck
              aria-hidden='true'
              className='mt-0.5 size-4 shrink-0 text-foreground'
            />
            <div>
              <p className='text-xs font-medium tracking-[0.18em] text-foreground uppercase'>
                Simulated checkout — no payment collected
              </p>
              <p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
                Atelier Lite is a demonstration storefront. No card details or
                real payment are requested; confirming saves a demonstration
                order to your account history.
              </p>
            </div>
          </div>
        </div>

        <div className='border border-border bg-card'>
          <div className='flex items-center justify-between border-b border-border px-6 py-4'>
            <h2 className='font-heading text-xl font-medium text-foreground'>
              Order review
            </h2>
            <span className='text-xs tracking-[0.14em] text-muted-foreground uppercase'>
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>

          <ul className='divide-y divide-border'>
            {items.map((line) => (
              <li
                key={line.key}
                className='flex gap-4 px-6 py-5 sm:gap-5'
              >
                <div className='relative aspect-3/4 w-16 shrink-0 overflow-hidden bg-muted sm:w-20'>
                  <Image
                    src={line.product.images[0].src}
                    alt={line.product.images[0].alt}
                    fill
                    sizes='80px'
                    className='object-cover'
                  />
                </div>
                <div className='flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-start'>
                  <div className='min-w-0'>
                    <p className='font-heading text-lg font-medium text-foreground'>
                      {line.product.name}
                    </p>
                    <p className='mt-1 text-xs tracking-[0.12em] text-muted-foreground uppercase'>
                      Size {line.line.size} · {line.line.color} · Qty{' '}
                      {line.line.quantity}
                    </p>
                  </div>
                  <div className='text-left sm:text-right'>
                    <p className='text-sm font-medium text-foreground'>
                      {formatMoney(line.lineTotalMinor)}
                    </p>
                    {line.line.quantity > 1 ? (
                      <p className='mt-0.5 text-xs text-muted-foreground'>
                        {formatMoney(line.unitPriceMinor)} each
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <aside className='border border-border bg-card p-6 sm:p-8'>
        <h2 className='font-heading text-2xl font-medium text-foreground'>
          Summary
        </h2>

        <dl className='mt-6 space-y-3 border-b border-border pb-6 text-sm'>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Subtotal</dt>
            <dd className='text-foreground'>{formatMoney(subtotalMinor)}</dd>
          </div>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Payment</dt>
            <dd>Simulated ($0 charged)</dd>
          </div>
        </dl>

        <div className='mt-6 flex items-baseline justify-between'>
          <span className='text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'>
            Order total (USD)
          </span>
          <span className='font-heading text-2xl font-medium text-foreground'>
            {formatMoney(subtotalMinor)}
          </span>
        </div>

        {errorMessage ? (
          <div
            role='alert'
            className='mt-5 border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive'
          >
            {errorMessage}
          </div>
        ) : null}

        <Button
          type='button'
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          onClick={handlePlaceDemoOrder}
          className='mt-6 h-12 w-full rounded-none text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0'
        >
          {isSubmitting ? 'Saving demo order...' : 'Place demo order'}
        </Button>

        <p className='mt-4 text-center text-xs leading-relaxed text-muted-foreground'>
          Final prices are verified on the server from the Atelier catalogue
          before saving.
        </p>
      </aside>
    </div>
  );
}
