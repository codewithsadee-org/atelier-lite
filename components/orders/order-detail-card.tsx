import type { OrderDetailDto } from '@/features/orders/types';
import { formatMoney } from '@/lib/money';

export function formatOrderDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date);
}

export function formatOrderStatus(status: string): string {
  switch (status) {
    case 'paid':
      return 'Paid';
    case 'pending_payment':
      return 'Pending payment';
    case 'processing':
      return 'Processing';
    case 'payment_failed':
      return 'Payment failed';
    case 'cancelled':
      return 'Cancelled';
    case 'demo_completed':
      return 'Demo completed';
    default:
      return status.replaceAll('_', ' ');
  }
}

export function OrderDetailCard({ order }: { order: OrderDetailDto }) {
  return (
    <div className='border border-border bg-card'>
      <div className='grid gap-4 border-b border-border px-6 py-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-4'>
        <div>
          <p className='text-xs tracking-[0.16em] text-muted-foreground uppercase'>
            Order number
          </p>
          <p className='mt-1.5 font-mono text-sm font-medium text-foreground'>
            {order.orderNumber}
          </p>
        </div>

        <div>
          <p className='text-xs tracking-[0.16em] text-muted-foreground uppercase'>
            Date placed
          </p>
          <p className='mt-1.5 text-sm text-foreground'>
            {formatOrderDate(order.createdAt)}
          </p>
        </div>

        <div>
          <p className='text-xs tracking-[0.16em] text-muted-foreground uppercase'>
            Status
          </p>
          <p className='mt-1.5 inline-flex border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium tracking-[0.12em] text-foreground uppercase'>
            {formatOrderStatus(order.status)}
          </p>
        </div>

        <div>
          <p className='text-xs tracking-[0.16em] text-muted-foreground uppercase'>
            Total ({order.currency})
          </p>
          <p className='mt-1.5 font-heading text-xl font-medium text-foreground'>
            {formatMoney(order.totalMinor, order.currency)}
          </p>
        </div>
      </div>

      <div className='px-6 py-6 sm:px-8'>
        <div className='flex items-center justify-between'>
          <h2 className='font-heading text-xl font-medium text-foreground'>
            Items
          </h2>
          <span className='text-xs tracking-[0.14em] text-muted-foreground uppercase'>
            {order.itemCount} {order.itemCount === 1 ? 'piece' : 'pieces'}
          </span>
        </div>

        <ul className='mt-4 divide-y divide-border border-t border-b border-border'>
          {order.items.map((item) => (
            <li
              key={item.id}
              className='flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-center'
            >
              <div>
                <p className='font-heading text-lg font-medium text-foreground'>
                  {item.productName}
                </p>
                <p className='mt-1 text-xs tracking-[0.12em] text-muted-foreground uppercase'>
                  Size {item.size} · {item.color} · Qty {item.quantity}
                </p>
              </div>
              <div className='text-left sm:text-right'>
                <p className='text-sm font-medium text-foreground'>
                  {formatMoney(item.lineTotalMinor, order.currency)}
                </p>
                <p className='mt-0.5 text-xs text-muted-foreground'>
                  {formatMoney(item.unitPriceMinor, order.currency)} each
                </p>
              </div>
            </li>
          ))}
        </ul>

        <dl className='mt-6 space-y-2 text-sm sm:ml-auto sm:max-w-xs'>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Subtotal</dt>
            <dd className='text-foreground'>
              {formatMoney(order.subtotalMinor, order.currency)}
            </dd>
          </div>
          <div className='flex items-center justify-between text-muted-foreground'>
            <dt>Payment status</dt>
            <dd className='text-foreground'>
              {order.status === 'demo_completed'
                ? 'Simulated ($0.00)'
                : formatOrderStatus(order.status)}
            </dd>
          </div>
          <div className='flex items-baseline justify-between border-t border-border pt-3'>
            <dt className='text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'>
              Order total
            </dt>
            <dd className='font-heading text-2xl font-medium text-foreground'>
              {formatMoney(order.totalMinor, order.currency)}
            </dd>
          </div>
        </dl>

        {order.failureMessage ? (
          <p
            role='alert'
            className='mt-6 border border-destructive/40 bg-destructive/5 px-4 py-3 text-xs leading-relaxed text-destructive'
          >
            {order.failureMessage}
          </p>
        ) : null}

        <p className='mt-6 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground'>
          {order.status === 'demo_completed'
            ? 'Legacy demonstration order — item names, variants, and prices reflect purchase-time snapshots saved in Appwrite TablesDB.'
            : 'Item names, variants, and prices reflect purchase-time snapshots verified on the server and saved in Appwrite TablesDB.'}
        </p>
      </div>
    </div>
  );
}
