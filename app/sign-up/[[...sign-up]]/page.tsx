import { SignUp } from '@clerk/nextjs';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Create account — Atelier',
  description:
    'Create an Atelier customer account to place demo orders and review order history.',
};

export default function SignUpPage() {
  return (
    <section className='mx-auto flex max-w-7xl flex-col items-center px-6 py-12 sm:px-10 sm:py-16 lg:px-16'>
      <div className='mb-8 text-center'>
        <p className='text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase'>
          Customer account
        </p>
        <h1 className='mt-3 font-heading text-4xl font-medium tracking-tight text-foreground sm:text-5xl'>
          Create account
        </h1>
      </div>

      <SignUp
        appearance={{
          variables: {
            colorPrimary: '#2c2926',
            colorBackground: '#fdfbf7',
            colorForeground: '#2c2926',
            colorMutedForeground: '#6b655e',
            borderRadius: '0px',
          },
          elements: {
            card: 'shadow-none border border-border',
          },
        }}
      />
    </section>
  );
}
