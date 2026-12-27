'use client';

import { ChevronDown, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import {
  PRODUCT_CATEGORIES,
  PRODUCT_SORT_OPTIONS,
  type ProductCategory,
  type ProductSortOption,
} from '@/features/catalogue/types';

type ProductFiltersProps = {
  initialQuery: string;
  initialCategory: ProductCategory | '';
  initialSort: ProductSortOption;
  resultCount: number;
};

function buildShopHref(
  query: string,
  category: ProductCategory | '',
  sort: ProductSortOption,
): string {
  const params = new URLSearchParams();
  const trimmed = query.trim();

  if (trimmed) {
    params.set('q', trimmed);
  }
  if (category) {
    params.set('category', category);
  }
  if (sort !== 'featured') {
    params.set('sort', sort);
  }

  const search = params.toString();
  return search ? `/shop?${search}` : '/shop';
}

export function ProductFilters({
  initialQuery,
  initialCategory,
  initialSort,
  resultCount,
}: ProductFiltersProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    if (query.trim() !== initialQuery) {
      setQuery(initialQuery);
    }
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  function navigate(
    nextQuery: string,
    nextCategory: ProductCategory | '',
    nextSort: ProductSortOption,
  ) {
    router.replace(buildShopHref(nextQuery, nextCategory, nextSort), {
      scroll: false,
    });
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      navigate(value, initialCategory, initialSort);
    }, 200);
  }

  function handleClearQuery() {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setQuery('');
    navigate('', initialCategory, initialSort);
  }

  function handleCategoryChange(nextCategory: ProductCategory | '') {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    navigate(query, nextCategory, initialSort);
  }

  function handleSortChange(nextSort: ProductSortOption) {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    navigate(query, initialCategory, nextSort);
  }

  const hasActiveFilters =
    Boolean(query.trim()) ||
    Boolean(initialCategory) ||
    initialSort !== 'featured';

  return (
    <section
      aria-label='Catalogue filters'
      className='flex flex-col gap-5 border-y border-border py-5'
    >
      <div className='flex flex-col gap-4 md:flex-row md:items-end md:justify-between'>
        <div className='w-full md:max-w-sm'>
          <label
            htmlFor='shop-search'
            className='block text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'
          >
            Search
          </label>
          <div className='relative mt-2'>
            <Search
              aria-hidden='true'
              className='pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground'
            />
            <input
              id='shop-search'
              name='q'
              type='text'
              role='searchbox'
              inputMode='search'
              autoComplete='off'
              value={query}
              onChange={(event) => handleQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  if (debounceRef.current) {
                    clearTimeout(debounceRef.current);
                  }
                  navigate(query, initialCategory, initialSort);
                }
              }}
              placeholder='Search by name or detail'
              className='h-11 w-full border border-input bg-card pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
            />
            {query ? (
              <button
                type='button'
                onClick={handleClearQuery}
                aria-label='Clear search'
                className='absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center text-muted-foreground hover:text-foreground'
              >
                <X
                  aria-hidden='true'
                  className='size-4'
                />
              </button>
            ) : null}
          </div>
        </div>

        <div className='flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-4'>
          <div className='w-full sm:w-56'>
            <label
              htmlFor='shop-sort'
              className='block text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase'
            >
              Sort
            </label>
            <div className='relative mt-2'>
              <select
                id='shop-sort'
                name='sort'
                value={initialSort}
                onChange={(event) =>
                  handleSortChange(event.target.value as ProductSortOption)
                }
                className='h-11 w-full appearance-none border border-input bg-card pr-10 pl-3.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'
              >
                {PRODUCT_SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground'
              />
            </div>
          </div>
        </div>
      </div>

      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div
          role='group'
          aria-label='Filter by category'
          className='flex flex-wrap gap-2'
        >
          <button
            type='button'
            aria-pressed={initialCategory === ''}
            onClick={() => handleCategoryChange('')}
            className={
              initialCategory === ''
                ? 'inline-flex min-h-10 items-center border border-primary bg-primary px-4 text-xs font-medium tracking-[0.14em] text-primary-foreground uppercase'
                : 'inline-flex min-h-10 items-center border border-border bg-card px-4 text-xs font-medium tracking-[0.14em] text-foreground uppercase hover:bg-muted'
            }
          >
            All
          </button>
          {PRODUCT_CATEGORIES.map((category) => {
            const active = initialCategory === category;
            return (
              <button
                key={category}
                type='button'
                aria-pressed={active}
                onClick={() => handleCategoryChange(category)}
                className={
                  active
                    ? 'inline-flex min-h-10 items-center border border-primary bg-primary px-4 text-xs font-medium tracking-[0.14em] text-primary-foreground uppercase'
                    : 'inline-flex min-h-10 items-center border border-border bg-card px-4 text-xs font-medium tracking-[0.14em] text-foreground uppercase hover:bg-muted'
                }
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className='flex items-center justify-between gap-4 sm:justify-end'>
          <p
            aria-live='polite'
            className='text-xs tracking-[0.12em] text-muted-foreground uppercase'
          >
            {resultCount} {resultCount === 1 ? 'piece' : 'pieces'}
          </p>
          {hasActiveFilters ? (
            <button
              type='button'
              onClick={() => {
                if (debounceRef.current) {
                  clearTimeout(debounceRef.current);
                }
                setQuery('');
                navigate('', '', 'featured');
              }}
              className='text-xs font-medium tracking-[0.12em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
            >
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
