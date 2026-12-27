'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import type { ResolvedCartLine } from '@/features/cart/types';
import { MAX_ITEM_QUANTITY } from '@/features/catalogue/types';
import { formatMoney } from '@/lib/money';

type CartLineItemProps = {
  item: ResolvedCartLine;
  onUpdateQuantity: (key: string, quantity: number) => void;
  onRemove: (key: string) => void;
};

export function CartLineItem({
  item,
  onUpdateQuantity,
  onRemove,
}: CartLineItemProps) {
  const { key, line, product, unitPriceMinor, lineTotalMinor } = item;
  const primaryImage = product.images[0];

  return (
    <li className='flex flex-col gap-5 py-6 sm:flex-row sm:items-start sm:gap-6'>
      <Link
        href={`/products/${product.slug}`}
        className='relative aspect-[3/4] w-28 shrink-0 overflow-hidden bg-secondary sm:w-32'
      >
        <Image
          src={primaryImage.src}
          alt={primaryImage.alt}
          fill
          sizes='(min-width: 640px) 128px, 112px'
          className='object-cover object-top'
        />
      </Link>

      <div className='flex flex-1 flex-col gap-4'>
        <div className='flex flex-col justify-between gap-2 sm:flex-row sm:items-start'>
          <div>
            <p className='text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase'>
              {product.category}
            </p>
            <h2 className='mt-1 font-heading text-2xl leading-snug font-medium text-foreground'>
              <Link
                href={`/products/${product.slug}`}
                className='underline-offset-4 hover:underline'
              >
                {product.name}
              </Link>
            </h2>
            <dl className='mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground'>
              <div className='flex gap-1.5'>
                <dt>Colour:</dt>
                <dd className='text-foreground'>{line.color}</dd>
              </div>
              <div className='flex gap-1.5'>
                <dt>Size:</dt>
                <dd className='text-foreground'>{line.size}</dd>
              </div>
              <div className='flex gap-1.5'>
                <dt>Unit:</dt>
                <dd className='text-foreground tabular-nums'>
                  {formatMoney(unitPriceMinor)}
                </dd>
              </div>
            </dl>
          </div>

          <p className='text-base font-medium text-foreground tabular-nums'>
            {formatMoney(lineTotalMinor)}
          </p>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div
            role='group'
            aria-label={`Quantity for ${product.name}, ${line.color}, size ${line.size}`}
            className='inline-flex items-center border border-border bg-card'
          >
            <button
              type='button'
              aria-label={`Decrease quantity for ${product.name}`}
              disabled={line.quantity <= 1}
              onClick={() => onUpdateQuantity(key, line.quantity - 1)}
              className='inline-flex size-11 items-center justify-center text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40'
            >
              <Minus
                aria-hidden='true'
                className='size-4'
              />
            </button>
            <span
              aria-live='polite'
              className='min-w-10 text-center text-sm font-medium tabular-nums'
            >
              {line.quantity}
            </span>
            <button
              type='button'
              aria-label={`Increase quantity for ${product.name}`}
              disabled={line.quantity >= MAX_ITEM_QUANTITY}
              onClick={() => onUpdateQuantity(key, line.quantity + 1)}
              className='inline-flex size-11 items-center justify-center text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40'
            >
              <Plus
                aria-hidden='true'
                className='size-4'
              />
            </button>
          </div>

          <button
            type='button'
            onClick={() => onRemove(key)}
            className='inline-flex min-h-11 items-center gap-2 px-2 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase underline-offset-4 hover:text-foreground hover:underline'
          >
            <Trash2
              aria-hidden='true'
              className='size-3.5'
            />
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
