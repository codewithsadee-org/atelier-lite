import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import {
  createDemoOrder,
  listCustomerOrders,
  OrderConflictError,
  OrderValidationError,
} from '@/features/orders/service';
import { createOrderRequestSchema } from '@/lib/validation/orders';

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401 },
    );
  }

  try {
    const orders = await listCustomerOrders(userId);
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    console.error('Failed to list customer orders:', error);
    return NextResponse.json(
      { error: 'Unable to load orders right now. Please try again.' },
      { status: 500 },
    );
  }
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
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    );
  }

  const parsed = createOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Invalid order data.';
    return NextResponse.json({ error: firstIssue }, { status: 400 });
  }

  try {
    const { order, created } = await createDemoOrder({
      clerkUserId: userId,
      checkoutKey: parsed.data.checkoutKey,
      items: parsed.data.items,
    });

    return NextResponse.json(
      { order, duplicate: !created },
      { status: created ? 201 : 200 },
    );
  } catch (error) {
    if (error instanceof OrderValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof OrderConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }

    console.error('Failed to create demo order:', error);
    return NextResponse.json(
      { error: 'Unable to place demo order right now. Please try again.' },
      { status: 500 },
    );
  }
}
