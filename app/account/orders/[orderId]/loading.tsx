import { Skeleton } from '@/components/ui/skeleton';

export default function OrderDetailLoading() {
  return (
    <section
      aria-busy='true'
      aria-label='Loading order details'
      className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'
    >
      <span className='sr-only'>Loading order details…</span>

      <div className='mb-8'>
        <Skeleton className='h-4 w-32' />
      </div>

      <div className='border border-border bg-card'>
        <div className='flex flex-col gap-4 border-b border-border px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8'>
          <div className='space-y-2.5'>
            <Skeleton className='h-3 w-28' />
            <Skeleton className='h-8 w-52' />
            <Skeleton className='h-3.5 w-40' />
          </div>
          <Skeleton className='h-7 w-28' />
        </div>

        <div className='divide-y divide-border'>
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className='flex items-center justify-between gap-4 px-6 py-5 sm:px-8'
            >
              <div className='space-y-2'>
                <Skeleton className='h-5 w-44' />
                <Skeleton className='h-3.5 w-32' />
              </div>
              <Skeleton className='h-4 w-16' />
            </div>
          ))}
        </div>

        <div className='flex items-center justify-between border-t border-border px-6 py-6 sm:px-8'>
          <Skeleton className='h-4 w-24' />
          <Skeleton className='h-7 w-24' />
        </div>
      </div>
    </section>
  );
}
