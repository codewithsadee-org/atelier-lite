'use client';

import { motion, useReducedMotion } from 'motion/react';

import { EDITORIAL_EASE } from '@/components/motion/reveal';

export default function Template({ children }: { children: React.ReactNode }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
