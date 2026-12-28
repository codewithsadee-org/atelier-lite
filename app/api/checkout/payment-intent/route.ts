import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import {
  createOrReuseCheckoutPaymentIntent,
  OrderConflictError,
  OrderValidationError,
} from '@/features/orders/service';
import { createOrderRequestSchema } from '@/lib/validation/orders';

const MAX_CHECKOUT_BODY_BYTES = 16 * 1024;

class PayloadTooLargeError extends Error {
  constructor() {
    super('Checkout request body is too large.');
    this.name = 'PayloadTooLargeError';
  }
}

async function readBoundedJsonBody(
  request: Request,
  maxBytes: number,
): Promise<unknown> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new PayloadTooLargeError();
    }
  }

  if (!request.body) {
    return JSON.parse('');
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
        throw new PayloadTooLargeError();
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

  return JSON.parse(new TextDecoder().decode(merged));
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await readBoundedJsonBody(request, MAX_CHECKOUT_BODY_BYTES);
  } catch (error) {
    if (error instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: 'Checkout request body is too large.' },
        { status: 413 },
      );
    }
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  const parsed = createOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? 'Invalid checkout request.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const { order, clientSecret, alreadyPaid, created } =
      await createOrReuseCheckoutPaymentIntent({
        clerkUserId: userId,
        checkoutKey: parsed.data.checkoutKey,
        items: parsed.data.items,
      });

    return NextResponse.json(
      {
        orderId: order.id,
        orderNumber: order.orderNumber,
        amountMinor: order.totalMinor,
        currency: order.currency,
        clientSecret,
        alreadyPaid,
      },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof OrderConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error('Failed to initialize Stripe PaymentIntent:', error);
    return NextResponse.json(
      { error: 'Unable to initialize payment right now. Please try again.' },
      { status: 500 },
    );
  }
}
