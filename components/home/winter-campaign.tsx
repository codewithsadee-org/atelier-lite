import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Reveal } from '@/components/motion/reveal';
import { buttonVariants } from '@/components/ui/button';

export function WinterCampaign() {
  return (
    <section
      aria-labelledby='winter-campaign-heading'
      className='border-y border-border bg-secondary'
    >
      <div className='mx-auto grid max-w-7xl grid-cols-1 lg:grid-cols-12'>
        <Reveal className='relative aspect-4/5 w-full overflow-hidden bg-muted sm:aspect-16/10 lg:col-span-6 lg:aspect-auto lg:min-h-[36rem]'>
          <Image
            src='/images/winter-campaign.jpg'
            alt='Atelier Winter Edit campaign featuring an unlined oat wool coat layered over ivory ribbed knitwear beside a sunlit limestone colonnade'
            fill
            sizes='(max-width: 1024px) 100vw, 50vw'
            className='object-cover object-top'
          />
        </Reveal>

        <Reveal
          delay={0.08}
          className='flex flex-col justify-center px-6 py-12 sm:px-10 sm:py-16 lg:col-span-6 lg:px-16 lg:py-20'
        >
          <p className='text-xs font-medium tracking-[0.22em] text-accent-foreground uppercase'>
            Winter Edit
          </p>
          <h2
            id='winter-campaign-heading'
            className='mt-3 font-heading text-4xl leading-[1.02] font-medium tracking-tight text-foreground sm:text-5xl lg:text-6xl'
          >
            Quiet warmth for the colder months.
          </h2>
          <p className='mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base'>
            Unlined double-faced wool coats and medium-weight ribbed knits cut
            to layer cleanly without weight — calibrated in oat, stone, and
            ivory.
          </p>

          <div className='mt-8 flex flex-wrap items-center gap-4'>
            <Link
              href='/shop?category=Outerwear'
              className={buttonVariants({
                className:
                  'h-11 gap-2.5 rounded-none px-6 text-xs tracking-[0.16em] uppercase motion-reduce:transition-none motion-reduce:active:translate-y-0',
              })}
            >
              Shop the Winter Edit
              <ArrowUpRight aria-hidden='true' />
            </Link>

            <Link
              href='/shop?category=Knitwear'
              className='inline-flex min-h-11 items-center gap-1.5 text-xs font-medium tracking-[0.16em] text-foreground underline underline-offset-4 hover:text-accent-foreground uppercase'
            >
              Explore knitwear
              <ArrowUpRight
                aria-hidden='true'
                className='size-3.5'
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
