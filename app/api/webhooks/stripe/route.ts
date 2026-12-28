import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

import { processStripePaymentIntentWebhook } from '@/features/orders/service';
import { getStripeClient, getStripeWebhookSecret } from '@/lib/stripe/server';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json(
      { error: 'Missing Stripe signature header.' },
      { status: 400 },
    );
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    const stripe = getStripeClient();
    const webhookSecret = getStripeWebhookSecret();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (error) {
    console.error('Stripe webhook signature verification failed:', error);
    return NextResponse.json(
      { error: 'Invalid Stripe webhook signature.' },
      { status: 400 },
    );
  }

  try {
    const result = await processStripePaymentIntentWebhook(event);
    return NextResponse.json(
      {
        received: true,
        duplicate: result.duplicate,
        handled: result.handled,
        orderId: result.orderId,
        status: result.status,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Failed to process Stripe webhook event:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed.' },
      { status: 500 },
    );
  }
}
