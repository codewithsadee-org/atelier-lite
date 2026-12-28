import { cn } from '@/lib/utils';

type SkeletonProps = React.ComponentProps<'div'>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden='true'
      className={cn('atelier-skeleton', className)}
      {...props}
    />
  );
}
