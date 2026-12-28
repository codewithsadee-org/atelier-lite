'use client';

import { AnimatePresence, motion } from 'motion/react';
import Image from 'next/image';
import { useState } from 'react';

import { EDITORIAL_EASE } from '@/components/motion/reveal';
import type { ProductImage } from '@/features/catalogue/types';

type ProductGalleryProps = {
  images: readonly ProductImage[];
};

export function ProductGallery({ images }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [loadedSrcs, setLoadedSrcs] = useState<Record<string, boolean>>({});
  const currentImage = images[activeIndex] ?? images[0];
  const isCurrentLoaded = Boolean(loadedSrcs[currentImage.src]);

  function markLoaded(src: string) {
    setLoadedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }

  return (
    <div className='flex flex-col gap-3'>
      <div className='relative aspect-[3/4] w-full overflow-hidden border border-border bg-secondary'>
        {!isCurrentLoaded ? (
          <div
            aria-hidden='true'
            className='atelier-skeleton absolute inset-0'
          />
        ) : null}
        <AnimatePresence
          mode='wait'
          initial={false}
        >
          <motion.div
            key={currentImage.src}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className='absolute inset-0'
          >
            <Image
              src={currentImage.src}
              alt={currentImage.alt}
              fill
              priority={activeIndex === 0}
              sizes='(min-width: 1024px) 50vw, 100vw'
              onLoad={() => markLoaded(currentImage.src)}
              className='object-cover object-top'
            />
          </motion.div>
        </AnimatePresence>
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
                    ? 'relative aspect-[3/4] overflow-hidden border-2 border-primary bg-secondary transition-opacity duration-200 motion-reduce:transition-none'
                    : 'relative aspect-[3/4] overflow-hidden border border-border bg-secondary opacity-70 transition-opacity duration-200 hover:opacity-100 motion-reduce:transition-none'
                }
              >
                <Image
                  src={image.src}
                  alt=''
                  fill
                  sizes='120px'
                  className='object-cover object-top'
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
