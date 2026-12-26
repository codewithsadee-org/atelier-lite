'use client';

import { Minus, Plus } from 'lucide-react';

import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';

type QuantitySelectorProps = {
  value: number;
  onChange: (nextValue: number) => void;
  min?: number;
  max?: number;
};

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = MAX_ITEM_QUANTITY,
}: QuantitySelectorProps) {
  return (
    <div className='flex flex-col gap-2.5'>
      <span
        id='quantity-label'
        className='text-xs font-medium tracking-[0.16em] text-foreground uppercase'
      >
        Quantity
      </span>
      <div
        role='group'
        aria-labelledby='quantity-label'
        className='inline-flex w-fit items-center border border-border bg-card'
      >
        <button
          type='button'
          aria-label='Decrease quantity'
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className='inline-flex size-11 items-center justify-center text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40'
        >
          <Minus
            aria-hidden='true'
            className='size-4'
          />
        </button>
        <span
          aria-live='polite'
          className='min-w-12 text-center text-sm font-medium tabular-nums'
        >
          {value}
        </span>
        <button
          type='button'
          aria-label='Increase quantity'
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className='inline-flex size-11 items-center justify-center text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40'
        >
          <Plus
            aria-hidden='true'
            className='size-4'
          />
        </button>
      </div>
    </div>
  );
}
