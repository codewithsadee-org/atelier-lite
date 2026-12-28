import { Skeleton } from '@/components/ui/skeleton';

export default function ShopLoading() {
  return (
    <div
      aria-busy='true'
      aria-label='Loading shop collection'
      className='mx-auto max-w-7xl px-6 py-10 sm:px-10 sm:py-14 lg:px-16'
    >
      <span className='sr-only'>Loading shop collection…</span>

      <header className='max-w-xl'>
        <Skeleton className='h-3 w-24' />
        <Skeleton className='mt-4 h-12 w-40 sm:h-14' />
        <Skeleton className='mt-5 h-4 w-full max-w-md' />
        <Skeleton className='mt-2 h-4 w-3/4 max-w-sm' />
      </header>

      <div className='mt-8 space-y-5 border-y border-border py-5 sm:mt-10'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          <Skeleton className='h-11 w-full sm:max-w-xs' />
          <div className='flex items-center gap-3'>
            <Skeleton className='h-4 w-16' />
            <Skeleton className='h-11 w-40' />
          </div>
        </div>
        <div className='flex flex-wrap gap-2'>
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton
              key={index}
              className='h-9 w-22'
            />
          ))}
        </div>
      </div>

      <section
        aria-label='Loading products'
        className='mt-8 sm:mt-10'
      >
        <div className='grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3'>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index}>
              <Skeleton className='aspect-3/4 w-full' />
              <div className='mt-4 flex items-baseline justify-between gap-4'>
                <div className='space-y-2'>
                  <Skeleton className='h-5 w-36' />
                  <Skeleton className='h-3 w-20' />
                </div>
                <Skeleton className='h-4 w-14' />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
