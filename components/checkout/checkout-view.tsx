'use client';

import { Elements } from '@stripe/react-stripe-js';
import { loadStripe, type Appearance } from '@stripe/stripe-js';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/features/cart/cart-context';
import { formatMoney } from '@/lib/money';

import { StripePaymentForm } from './stripe-payment-form';

export const CHECKOUT_KEY_STORAGE_KEY = 'atelier_checkout_key_v1';

const publishableKey =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim() ?? '';
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const STRIPE_APPEARANCE: Appearance = {
  theme: 'flat',
  variables: {
    colorPrimary: '#302923',
    colorBackground: '#FDFBF7',
    colorText: '#2A231E',
    colorDanger: '#B43C2F',
    fontFamily: 'Inter, system-ui, sans-serif',
    borderRadius: '0px',
    spacingUnit: '4px',
  },
  rules: {
    '.Input': {
      border: '1px solid #DCD4C8',
      backgroundColor: '#FFFFFF',
      boxShadow: 'none',
    },
    '.Input:focus': {
      border: '1px solid #302923',
      boxShadow: 'none',
    },
    '.Tab': {
      border: '1px solid #DCD4C8',
      backgroundColor: '#F6F2EB',
      boxShadow: 'none',
    },
    '.Tab--selected': {
      border: '1px solid #302923',
      backgroundColor: '#FFFFFF',
      boxShadow: 'none',
    },
  },
};

type StoredCheckoutKey = {
  signature: string;
  key: string;
};

type PaymentIntentSession = {
  orderId: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  clientSecret: string;
  signature: string;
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
  const { lines, items, itemCount, subtotalMinor, isHydrated } = useCart();

  const [session, setSession] = useState<PaymentIntentSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(false);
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

  useEffect(() => {
    if (!isHydrated || lines.length === 0 || !stripePromise) {
      return;
    }
    if (session && session.signature === cartSignature) {
      return;
    }

    let cancelled = false;

    function resolveCheckoutKey(): string {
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

    async function initPaymentIntent() {
      setIsInitializing(true);
      setErrorMessage(null);

      const checkoutKey = resolveCheckoutKey();
      const submittedItems = lines.map(
        ({ productId, size, color, quantity }) => ({
          productId,
          size,
          color,
          quantity,
        }),
      );

      try {
        const response = await fetch('/api/checkout/payment-intent', {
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
          orderId?: string;
          orderNumber?: string;
          amountMinor?: number;
          currency?: string;
          clientSecret?: string | null;
          alreadyPaid?: boolean;
          error?: string;
        } | null;

        if (cancelled) return;

        if (!response.ok || !payload?.orderId) {
          if (response.status === 409) {
            keyStateRef.current = null;
            storagePersistedRef.current = writeStoredCheckoutKey(null);
          }
          setErrorMessage(
            payload?.error ??
              'Unable to initialize Stripe checkout right now. Please refresh and try again.',
          );
          setIsInitializing(false);
          return;
        }

        if (payload.alreadyPaid) {
          router.replace(
            `/checkout/success/${encodeURIComponent(payload.orderId)}`,
          );
          return;
        }

        if (!payload.clientSecret) {
          setErrorMessage('Payment session could not be initialized.');
          setIsInitializing(false);
          return;
        }

        setSession({
          orderId: payload.orderId,
          orderNumber: payload.orderNumber ?? '',
          amountMinor: payload.amountMinor ?? subtotalMinor,
          currency: payload.currency ?? 'USD',
          clientSecret: payload.clientSecret,
          signature: cartSignature,
        });
        setIsInitializing(false);
      } catch {
        if (cancelled) return;
        setErrorMessage(
          'Network error while initializing payment. Your cart has been preserved — please try again.',
        );
        setIsInitializing(false);
      }
    }

    void initPaymentIntent();

    return () => {
      cancelled = true;
    };
  }, [cartSignature, isHydrated, lines, router, session, subtotalMinor]);

  if (!isHydrated) {
    return (
      <div
        aria-busy='true'
        aria-label='Loading checkout'
        className='grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start'
      >
        <span className='sr-only'>Loading checkout…</span>
        <div className='space-y-6'>
          <div className='border border-border bg-card p-6'>
            <Skeleton className='h-4 w-60' />
            <Skeleton className='mt-3 h-4 w-full max-w-lg' />
          </div>
          <div className='border border-border bg-card p-6'>
            <Skeleton className='h-6 w-36' />
            <Skeleton className='mt-4 h-44 w-full' />
          </div>
        </div>
        <aside className='border border-border bg-card p-6 sm:p-8'>
          <Skeleton className='h-7 w-28' />
          <Skeleton className='mt-6 h-24 w-full' />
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
          Add pieces from the collection before proceeding to checkout.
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

  const activeSession =
    session && session.signature === cartSignature ? session : null;
  const displayedError =
    errorMessage ??
    (!stripePromise
      ? 'Stripe publishable key is not configured. Add NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env.local.'
      : null);

  return (
    <div className='grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start'>
      <div className='space-y-6'>
        <div className='border border-border bg-card p-6'>
          <div className='flex items-start gap-3'>
            <ShieldCheck
              aria-hidden='true'
              className='mt-0.5 size-4 shrink-0 text-foreground'
            />
            <div>
              <p className='text-xs font-medium tracking-[0.18em] text-foreground uppercase'>
                Secure payment via Stripe (Test Mode)
              </p>
              <p className='mt-1.5 text-sm leading-relaxed text-muted-foreground'>
                Order totals are calculated on the server from the Atelier
                catalogue. Payment confirmation is verified exclusively via
                signed Stripe webhooks.
              </p>
            </div>
          </div>
        </div>

        <div className='border border-border bg-card p-6 sm:p-8'>
          <h2 className='font-heading text-2xl font-medium text-foreground'>
            Payment details
          </h2>

          <div className='mt-6'>
            {displayedError ? (
              <div
                role='alert'
                className='border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive'
              >
                {displayedError}
              </div>
            ) : null}

            {isInitializing || (!activeSession && !displayedError) ? (
              <div
                aria-busy='true'
                className='space-y-4'
              >
                <Skeleton className='h-11 w-full' />
                <div className='grid grid-cols-2 gap-4'>
                  <Skeleton className='h-11 w-full' />
                  <Skeleton className='h-11 w-full' />
                </div>
                <Skeleton className='h-12 w-full' />
              </div>
            ) : activeSession && stripePromise ? (
              <Elements
                key={activeSession.clientSecret}
                stripe={stripePromise}
                options={{
                  clientSecret: activeSession.clientSecret,
                  appearance: STRIPE_APPEARANCE,
                }}
              >
                <StripePaymentForm
                  orderId={activeSession.orderId}
                  amountMinor={activeSession.amountMinor}
                  currency={activeSession.currency}
                />
              </Elements>
            ) : null}
          </div>
        </div>
      </div>

      <aside className='border border-border bg-card p-6 sm:p-8'>
        <div className='flex items-center justify-between border-b border-border pb-4'>
          <h2 className='font-heading text-2xl font-medium text-foreground'>
            Order summary
          </h2>
          <span className='text-xs tracking-[0.14em] text-muted-foreground uppercase'>
            {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </span>
        </div>

        <ul className='divide-y divide-border border-b border-border'>
          {items.map((line) => (
            <li
              key={line.key}
              className='flex gap-4 py-4'
            >
              <div className='relative aspect-3/4 w-14 shrink-0 overflow-hidden bg-muted'>
                <Image
                  src={line.product.images[0].src}
                  alt={line.product.images[0].alt}
                  fill
                  sizes='56px'
                  className='object-cover'
                />
              </div>
              <div className='min-w-0 flex-1'>
                <p className='font-heading text-base font-medium text-foreground'>
                  {line.product.name}
                </p>
                <p className='mt-0.5 text-xs tracking-[0.1em] text-muted-foreground uppercase'>
                  {line.line.size} · {line.line.color} · Qty{' '}
                  {line.line.quantity}
                </p>
              </div>
              <p className='shrink-0 text-sm font-medium text-foreground tabular-nums'>
                {formatMoney(line.lineTotalMinor)}
              </p>
            </li>
          ))}
        </ul>

        <dl className='mt-5 space-y-2.5 border-b border-border pb-5 text-sm'>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Subtotal</dt>
            <dd className='text-foreground tabular-nums'>
              {formatMoney(subtotalMinor)}
            </dd>
          </div>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Shipping</dt>
            <dd>Complimentary</dd>
          </div>
        </dl>

        <div className='mt-5 flex items-baseline justify-between'>
          <span className='text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'>
            Total (USD)
          </span>
          <span className='font-heading text-2xl font-medium text-foreground tabular-nums'>
            {formatMoney(subtotalMinor)}
          </span>
        </div>
      </aside>
    </div>
  );
}
