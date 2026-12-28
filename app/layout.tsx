import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { MotionProvider } from '@/components/motion/motion-provider';
import { CartProvider } from '@/features/cart/cart-context';

import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: 'variable',
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
});

export const metadata: Metadata = {
  title: 'Atelier — A study in simplicity',
  description:
    'Atelier is a contemporary fashion concept shaped by clean lines, soft neutrals, and simple silhouettes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      signInUrl='/sign-in'
      signUpUrl='/sign-up'
    >
      <html
        lang='en'
        className={`${inter.variable} ${cormorant.variable}`}
      >
        <body className='flex min-h-svh flex-col antialiased'>
          <MotionProvider>
            <CartProvider>
              <SiteHeader />
              <main className='flex-1'>{children}</main>
              <SiteFooter />
            </CartProvider>
          </MotionProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
