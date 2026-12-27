import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import { getCustomerOrderById } from '@/features/orders/service';
import { orderIdParamSchema } from '@/lib/validation/orders';

type OrderDetailRouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function GET(_request: Request, context: OrderDetailRouteContext) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401 },
    );
  }

  const { orderId } = await context.params;
  const parsedId = orderIdParamSchema.safeParse(orderId);
  if (!parsedId.success) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  try {
    const order = await getCustomerOrderById(userId, parsedId.data);
    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch customer order:', error);
    return NextResponse.json(
      { error: 'Unable to load order right now. Please try again.' },
      { status: 500 },
    );
  }
}
