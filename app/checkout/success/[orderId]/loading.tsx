import { Skeleton } from '@/components/ui/skeleton';

export default function CheckoutSuccessLoading() {
  return (
    <section
      aria-busy='true'
      aria-label='Loading order confirmation'
      className='mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16 lg:px-16'
    >
      <span className='sr-only'>Loading order confirmation…</span>

      <header className='mb-10 max-w-xl space-y-3'>
        <Skeleton className='h-3 w-36' />
        <Skeleton className='h-11 w-64 sm:h-12' />
        <Skeleton className='h-4 w-full max-w-md' />
      </header>

      <div className='border border-border bg-card'>
        <div className='flex flex-col gap-4 border-b border-border px-6 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8'>
          <div className='space-y-2.5'>
            <Skeleton className='h-3 w-28' />
            <Skeleton className='h-8 w-52' />
          </div>
          <Skeleton className='h-7 w-28' />
        </div>
        <div className='space-y-4 px-6 py-6 sm:px-8'>
          <Skeleton className='h-5 w-48' />
          <Skeleton className='h-4 w-36' />
        </div>
      </div>
    </section>
  );
}
