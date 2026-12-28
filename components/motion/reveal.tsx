'use client';

import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const EDITORIAL_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

type RevealProps = Omit<HTMLMotionProps<'div'>, 'initial' | 'whileInView' | 'viewport'> & {
  delay?: number;
  duration?: number;
  y?: number;
  immediate?: boolean;
};

export function Reveal({
  children,
  delay = 0,
  duration = 0.55,
  y = 14,
  immediate = false,
  className,
  ...props
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();
  const offsetY = prefersReducedMotion ? 0 : y;

  if (immediate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: offsetY }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration, delay, ease: EDITORIAL_EASE }}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: offsetY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={EDITORIAL_VIEWPORT}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

type StaggerGroupProps = Omit<HTMLMotionProps<'div'>, 'initial' | 'whileInView' | 'viewport' | 'variants'> & {
  staggerDelay?: number;
  delayChildren?: number;
  immediate?: boolean;
};

export function StaggerGroup({
  children,
  staggerDelay = 0.08,
  delayChildren = 0,
  immediate = false,
  className,
  ...props
}: StaggerGroupProps) {
  const prefersReducedMotion = useReducedMotion();

  const variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: prefersReducedMotion ? 0 : staggerDelay,
        delayChildren: prefersReducedMotion ? 0 : delayChildren,
      },
    },
  };

  if (immediate) {
    return (
      <motion.div
        initial='hidden'
        animate='visible'
        variants={variants}
        className={className}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial='hidden'
      whileInView='visible'
      viewport={EDITORIAL_VIEWPORT}
      variants={variants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

type StaggerItemProps = Omit<HTMLMotionProps<'div'>, 'variants'> & {
  y?: number;
  duration?: number;
};

export function StaggerItem({
  children,
  y = 14,
  duration = 0.5,
  className,
  ...props
}: StaggerItemProps) {
  const prefersReducedMotion = useReducedMotion();
  const offsetY = prefersReducedMotion ? 0 : y;

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: offsetY },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
