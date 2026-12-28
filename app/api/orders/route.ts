import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import { listCustomerOrders } from '@/features/orders/service';
import { parseOrderListQuery } from '@/lib/validation/orders';

export async function GET(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const { page, limit } = parseOrderListQuery(searchParams);
    const result = await listCustomerOrders(userId, { page, limit });
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Failed to list customer orders:', error);
    return NextResponse.json(
      { error: 'Unable to load orders right now. Please try again.' },
      { status: 500 },
    );
  }
}
