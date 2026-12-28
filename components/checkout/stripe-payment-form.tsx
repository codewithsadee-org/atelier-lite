'use client';

import {
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import { Lock } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/money';

type StripePaymentFormProps = {
  orderId: string;
  amountMinor: number;
  currency: string;
};

export function StripePaymentForm({
  orderId,
  amountMinor,
  currency,
}: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [isConfirming, setIsConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!stripe || !elements || isConfirming) {
      return;
    }

    setIsConfirming(true);
    setErrorMessage(null);

    const returnUrl = `${window.location.origin}/checkout/success/${encodeURIComponent(orderId)}`;

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: returnUrl,
      },
      redirect: 'if_required',
    });

    if (error) {
      setErrorMessage(
        error.message ??
          'Your payment could not be completed. Please check your details and try again.',
      );
      setIsConfirming(false);
      return;
    }

    // Do not trust client confirmation as authoritative; redirect to the
    // server-verified order confirmation route which reflects webhook status.
    router.replace(`/checkout/success/${encodeURIComponent(orderId)}`);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className='space-y-6'
    >
      <PaymentElement
        options={{
          layout: 'tabs',
        }}
      />

      {errorMessage ? (
        <div
          role='alert'
          className='border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive'
        >
          {errorMessage}
        </div>
      ) : null}

      <Button
        type='submit'
        disabled={!stripe || !elements || isConfirming}
        aria-busy={isConfirming}
        className='h-12 w-full rounded-none text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0'
      >
        <Lock
          aria-hidden='true'
          className='size-3.5'
        />
        {isConfirming
          ? 'Processing payment...'
          : `Pay ${formatMoney(amountMinor, currency)}`}
      </Button>

      <p className='text-center text-xs leading-relaxed text-muted-foreground'>
        Payments are processed securely by Stripe (Test Mode). Final order
        confirmation is verified server-side via Stripe webhooks.
      </p>
    </form>
  );
}
