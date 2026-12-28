import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion/reveal';

const PILLARS = [
  {
    number: '01',
    title: 'Quiet Palette',
    body: 'Oat, chalk, sand, and charcoal calibrated to pair effortlessly across every piece in the collection.',
  },
  {
    number: '02',
    title: 'Considered Cut',
    body: 'Unlined coats, generous shirting, and pleated trousers shaped for fluid movement and clean layering.',
  },
  {
    number: '03',
    title: 'Everyday Longevity',
    body: 'Small-batch silhouettes designed without seasonal excess — pieces meant to be worn year after year.',
  },
] as const;

export function BrandStory() {
  return (
    <section
      aria-labelledby='about-heading'
      className='border-t border-border py-16 sm:py-24'
    >
      <div className='grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12'>
        <Reveal className='lg:col-span-5'>
          <p className='text-xs font-medium tracking-[0.22em] text-accent-foreground uppercase'>
            About Atelier
          </p>
          <h2
            id='about-heading'
            className='mt-3 font-heading text-4xl leading-[1.05] font-medium tracking-tight sm:text-5xl'
          >
            Designed around proportion, material, and restraint.
          </h2>
        </Reveal>

        <div className='lg:col-span-7'>
          <Reveal delay={0.06}>
            <p className='max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base'>
              Atelier is a contemporary fashion concept exploring how calm lines
              and a neutral palette shape the clothes we reach for every day.
              Each garment is reduced to its essential construction so texture
              and drape lead the silhouette.
            </p>
          </Reveal>

          <StaggerGroup
            staggerDelay={0.08}
            className='mt-10 grid grid-cols-1 gap-6 border-t border-border pt-8 sm:grid-cols-3'
          >
            {PILLARS.map((pillar) => (
              <StaggerItem key={pillar.number}>
                <p className='font-mono text-xs text-accent-foreground'>
                  {pillar.number}
                </p>
                <h3 className='mt-2 font-heading text-xl font-medium text-foreground'>
                  {pillar.title}
                </h3>
                <p className='mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm'>
                  {pillar.body}
                </p>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
