import React from 'react';
import { type Variants } from 'framer-motion';

export type ScrollAnimationVariant =
  | 'fade-up'
  | 'curtain-rise'
  | 'slide-left'
  | 'slide-right'
  | 'zoom-emerge'
  | 'perspective-unfold'
  | 'dock-up';

export interface ScrollSectionRevealProps {
  children: React.ReactNode;
  id?: string;
  className?: string;
  variant?: ScrollAnimationVariant;
  delay?: number;
  yOffset?: number;
  duration?: number;
  staggerChildren?: number;
  delayChildren?: number;
}

/**
 * Standard child item variants for staggered child elements within a section
 * (e.g., project cards, skill badges, metrics cards, timeline items).
 */
export const revealItemVariants: Variants = {
  hidden: { opacity: 1, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.18,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0,
    },
  },
};

/**
 * StaggerContainer component to wrap lists of cards or badges without hiding content.
 */
export const StaggerContainer: React.FC<{
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
}> = ({ children, className = '' }) => {
  return <div className={className}>{children}</div>;
};

/**
 * Child item wrapper that keeps content visible and interactive immediately.
 */
export const RevealItem: React.FC<{
  children: React.ReactNode;
  className?: string;
  yOffset?: number;
  duration?: number;
  variants?: Variants;
}> = ({ children, className = '' }) => {
  return <div className={className}>{children}</div>;
};

/**
 * Stable section wrapper keeping sections immediately readable, interactive,
 * and mounted across live prefers-reduced-motion preference changes.
 */
export const ScrollSectionReveal: React.FC<ScrollSectionRevealProps> = ({
  children,
  id,
  className = '',
}) => {
  return (
    <div id={id} className={`w-full ${className}`}>
      {children}
    </div>
  );
};

export default ScrollSectionReveal;
