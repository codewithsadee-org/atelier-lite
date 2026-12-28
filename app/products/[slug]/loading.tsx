import { Skeleton } from '@/components/ui/skeleton';

export default function ProductDetailLoading() {
  return (
    <div
      aria-busy='true'
      aria-label='Loading product details'
      className='mx-auto max-w-7xl px-6 py-8 sm:px-10 sm:py-12 lg:px-16'
    >
      <span className='sr-only'>Loading product details…</span>

      <div className='mb-6 sm:mb-8'>
        <Skeleton className='h-4 w-28' />
      </div>

      <div className='grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12'>
        <div className='space-y-4 lg:col-span-7'>
          <Skeleton className='aspect-3/4 w-full' />
          <div className='grid grid-cols-4 gap-3 sm:grid-cols-5'>
            <Skeleton className='aspect-3/4 w-full' />
            <Skeleton className='aspect-3/4 w-full' />
          </div>
        </div>

        <div className='flex flex-col lg:col-span-5'>
          <Skeleton className='h-3 w-20' />
          <Skeleton className='mt-3 h-11 w-3/4 sm:h-12' />
          <Skeleton className='mt-4 h-6 w-24' />
          <div className='mt-5 space-y-2 border-y border-border py-5'>
            <Skeleton className='h-4 w-full' />
            <Skeleton className='h-4 w-5/6' />
            <Skeleton className='h-4 w-2/3' />
          </div>

          <div className='mt-6 space-y-6'>
            <div className='space-y-3'>
              <Skeleton className='h-3 w-16' />
              <div className='flex gap-2'>
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton
                    key={index}
                    className='h-11 w-14'
                  />
                ))}
              </div>
            </div>
            <div className='space-y-3'>
              <Skeleton className='h-3 w-20' />
              <div className='flex gap-2'>
                <Skeleton className='h-11 w-24' />
                <Skeleton className='h-11 w-24' />
              </div>
            </div>
            <Skeleton className='h-12 w-full' />
          </div>
        </div>
      </div>
    </div>
  );
}
