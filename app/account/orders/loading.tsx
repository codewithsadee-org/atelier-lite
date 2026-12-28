import { Skeleton } from '@/components/ui/skeleton';

export default function AccountOrdersLoading() {
  return (
    <section
      aria-busy='true'
      aria-label='Loading order history'
      className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'
    >
      <span className='sr-only'>Loading order history…</span>

      <header className='mb-10'>
        <Skeleton className='h-4 w-32' />
        <Skeleton className='mt-6 h-3 w-20' />
        <Skeleton className='mt-3 h-11 w-36 sm:h-12' />
      </header>

      <div className='space-y-4'>
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className='flex flex-col gap-4 border border-border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6'
          >
            <div className='space-y-2.5'>
              <div className='flex items-center gap-3'>
                <Skeleton className='h-4 w-36' />
                <Skeleton className='h-5 w-24' />
              </div>
              <Skeleton className='h-3.5 w-44' />
            </div>
            <div className='flex items-center justify-between gap-4 sm:justify-end'>
              <Skeleton className='h-6 w-20' />
              <Skeleton className='h-4 w-16' />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
