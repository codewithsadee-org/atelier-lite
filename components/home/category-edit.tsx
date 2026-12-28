import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/reveal';

const CATEGORY_CARDS = [
  {
    title: 'Outerwear',
    subtitle: 'Architectural coats & fluid trenches',
    href: '/shop?category=Outerwear',
    imageSrc: '/images/products/double-faced-coat-front.jpg',
    imageAlt: 'Double-Faced Coat representing Atelier Outerwear',
    featured: true,
  },
  {
    title: 'Knitwear',
    subtitle: 'Fine-gauge ribs & soft drape',
    href: '/shop?category=Knitwear',
    imageSrc: '/images/products/fine-rib-sweater-front.jpg',
    imageAlt: 'Fine Rib Sweater representing Atelier Knitwear',
    featured: false,
  },
  {
    title: 'Trousers',
    subtitle: 'Pleated silhouettes in quiet tones',
    href: '/shop?category=Trousers',
    imageSrc: '/images/products/pleated-wide-trouser-front.jpg',
    imageAlt: 'Pleated Wide Trouser representing Atelier Trousers',
    featured: false,
  },
] as const;

export function CategoryEdit() {
  return (
    <section
      aria-labelledby='category-edit-heading'
      className='py-14 sm:py-20 lg:py-24'
    >
      <Reveal className='flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
        <div>
          <p className='text-xs font-medium tracking-[0.2em] text-accent-foreground uppercase'>
            Shop by category
          </p>
          <h2
            id='category-edit-heading'
            className='mt-2 font-heading text-4xl leading-none font-medium sm:text-5xl'
          >
            Curated silhouettes
          </h2>
        </div>
        <Link
          href='/shop'
          className='inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
        >
          Explore full catalogue
          <ArrowUpRight
            aria-hidden='true'
            className='size-4'
          />
        </Link>
      </Reveal>

      <StaggerGroup
        staggerDelay={0.09}
        className='mt-8 grid grid-cols-1 gap-6 sm:mt-10 sm:grid-cols-2 lg:grid-cols-12'
      >
        {CATEGORY_CARDS.map((card) => (
          <StaggerItem
            key={card.title}
            className={
              card.featured
                ? 'sm:col-span-2 lg:col-span-6'
                : 'lg:col-span-3'
            }
          >
            <Link
              href={card.href}
              className='group relative block overflow-hidden border border-border bg-secondary'
            >
              <div
                className={
                  card.featured
                    ? 'relative aspect-4/3 w-full sm:aspect-16/10 lg:aspect-auto lg:h-full lg:min-h-[30rem]'
                    : 'relative aspect-3/4 w-full lg:h-full lg:min-h-[30rem]'
                }
              >
                <Image
                  src={card.imageSrc}
                  alt={card.imageAlt}
                  fill
                  sizes={
                    card.featured
                      ? '(max-width: 1024px) 100vw, 50vw'
                      : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
                  }
                  className='object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100'
                />
                <div
                  aria-hidden='true'
                  className='absolute inset-0 bg-gradient-to-t from-foreground/70 via-foreground/15 to-transparent transition-opacity duration-500 group-hover:from-foreground/75 motion-reduce:transition-none'
                />
                <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-background'>
                  <div>
                    <h3 className='font-heading text-2xl font-medium tracking-tight sm:text-3xl'>
                      {card.title}
                    </h3>
                    <p className='mt-1 text-xs text-background/85'>
                      {card.subtitle}
                    </p>
                  </div>
                  <span
                    aria-hidden='true'
                    className='flex size-9 shrink-0 items-center justify-center border border-background/50 bg-background/10 backdrop-blur-xs transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0'
                  >
                    <ArrowUpRight className='size-4' />
                  </span>
                </div>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerGroup>
    </section>
  );
}
