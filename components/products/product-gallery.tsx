'use client';

import Image from 'next/image';
import { useState } from 'react';

import type { ProductImage } from '@/features/catalogue/types';

type ProductGalleryProps = {
  images: readonly ProductImage[];
};

export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = images[activeIndex] ?? images[0];

  return (
    <div className='flex flex-col gap-3'>
      <div className='relative aspect-[3/4] w-full overflow-hidden border border-border bg-secondary'>
        <Image
          src={currentImage.src}
          alt={currentImage.alt}
          fill
          unoptimized
          priority
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover'
        />
      </div>

      {images.length > 1 ? (
        <div
          role='group'
          aria-label='Product views'
          className='grid grid-cols-4 gap-3 sm:grid-cols-5'
        >
          {images.map((image, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={image.src}
                type='button'
                aria-pressed={isSelected}
                aria-label={`View image ${index + 1}: ${image.alt}`}
                onClick={() => setActiveIndex(index)}
                className={
                  isSelected
                    ? 'relative aspect-[3/4] overflow-hidden border-2 border-primary bg-secondary'
                    : 'relative aspect-[3/4] overflow-hidden border border-border bg-secondary opacity-75 hover:opacity-100'
                }
              >
                <Image
                  src={image.src}
                  alt=''
                  fill
                  unoptimized
                  sizes='120px'
                  className='object-cover'
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
