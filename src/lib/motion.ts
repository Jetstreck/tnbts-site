import type { Transition, Variants } from 'motion/react';

export const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITION_EDITORIAL: Transition = {
  duration: 0.72,
  ease: EASE_EDITORIAL,
};

export const TRANSITION_FAST: Transition = {
  duration: 0.24,
  ease: EASE_EDITORIAL,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.16,
} as const;

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITION_EDITORIAL,
  },
};

export const staggerContainerVariant: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.04,
    },
  },
};

