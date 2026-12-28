import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

import { processStripePaymentIntentWebhook } from '@/features/orders/service';
import { getStripeClient, getStripeWebhookSecret } from '@/lib/stripe/server';

export const runtime = 'nodejs';

const MAX_WEBHOOK_BODY_BYTES = 256 * 1024;

class WebhookPayloadTooLargeError extends Error {
  constructor() {
    super('Webhook payload exceeds maximum allowed size.');
    this.name = 'WebhookPayloadTooLargeError';
  }
}

async function readBoundedTextBody(
  request: Request,
  maxBytes: number,
): Promise<string> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new WebhookPayloadTooLargeError();
    }
  }

  if (!request.body) {
    return '';
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new WebhookPayloadTooLargeError();
      }
      chunks.push(value);
    }
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(merged);
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json(
      { error: 'Missing Stripe signature header.' },
      { status: 400 },
    );
  }

  let rawBody: string;
  try {
    rawBody = await readBoundedTextBody(request, MAX_WEBHOOK_BODY_BYTES);
  } catch (error) {
    if (error instanceof WebhookPayloadTooLargeError) {
      return NextResponse.json(
        { error: 'Webhook payload is too large.' },
        { status: 413 },
      );
    }
    return NextResponse.json(
      { error: 'Unable to read webhook body.' },
      { status: 400 },
    );
  }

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
