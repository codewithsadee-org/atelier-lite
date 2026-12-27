'use client';

import { Check } from 'lucide-react';

import { COLOR_SWATCHES } from '@/features/catalogue/products';

type VariantSelectorProps = {
  id: string;
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  showSwatches?: boolean;
};

export function VariantSelector({
  id,
  label,
  options,
  value,
  onChange,
  error,
  showSwatches = false,
}: VariantSelectorProps) {
  const errorId = `${id}-error`;

  return (
    <fieldset
      aria-describedby={error ? errorId : undefined}
      aria-invalid={error ? true : undefined}
      className='flex flex-col gap-2.5'
    >
      <legend className='flex w-full items-baseline justify-between text-xs font-medium tracking-[0.16em] uppercase'>
        <span className='text-foreground'>{label}</span>
        <span className='font-normal tracking-normal text-muted-foreground normal-case'>
          {value || 'Select an option'}
        </span>
      </legend>

      <div className='flex flex-wrap gap-2'>
        {options.map((option) => {
          const isSelected = value === option;
          const swatchColor = showSwatches ? COLOR_SWATCHES[option] : undefined;

          return (
            <button
              key={option}
              type='button'
              aria-pressed={isSelected}
              onClick={() => onChange(option)}
              className={
                isSelected
                  ? 'inline-flex min-h-11 min-w-12 items-center justify-center gap-2 border border-primary bg-primary px-3.5 text-sm font-medium text-primary-foreground'
                  : 'inline-flex min-h-11 min-w-12 items-center justify-center gap-2 border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted'
              }
            >
              {swatchColor ? (
                <span
                  aria-hidden='true'
                  className='size-3.5 shrink-0 rounded-full border border-foreground/25'
                  style={{ backgroundColor: swatchColor }}
                />
              ) : null}
              <span>{option}</span>
              {isSelected ? (
                <Check
                  aria-hidden='true'
                  className='size-3.5 shrink-0'
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {error ? (
        <p
          id={errorId}
          role='alert'
          className='text-xs font-medium text-destructive'
        >
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
