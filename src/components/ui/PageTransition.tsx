import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { PageId } from '../../types';
import { useIsMobile } from '../../hooks/useIsMobile';
import { playUiMotionSound } from '../../utils/uiMotionSound';

const MOBILE_PAGE_ORDER: PageId[] = [
  'overview',
  'schedule',
  'materials',
  'prep',
  'attendance',
  'exams',
  'assignments',
  'livequiz',
  'students',
  'trainers',
  'messages',
  'analytics',
  'reports',
  'settings',
  'uikit',
];

const DESKTOP_PAGE_ORDER: PageId[] = [
  'overview',
  'materials',
  'prep',
  'attendance',
  'exams',
  'assignments',
  'livequiz',
  'schedule',
  'students',
  'trainers',
  'messages',
  'analytics',
  'reports',
  'settings',
  'uikit',
];

export function getOrderedDirection(
  prevKey: string,
  nextKey: string,
  order: readonly string[]
): 1 | -1 {
  const prevIdx = order.indexOf(prevKey);
  const nextIdx = order.indexOf(nextKey);
  if (prevIdx === -1 || nextIdx === -1 || prevIdx === nextIdx) return 1;
  return nextIdx > prevIdx ? 1 : -1;
}

export function getPageDirection(
  prevPage: PageId,
  activePage: PageId,
  isMobile: boolean
): 1 | -1 {
  const order = isMobile ? MOBILE_PAGE_ORDER : DESKTOP_PAGE_ORDER;
  return getOrderedDirection(prevPage, activePage, order);
}

interface PageTransitionProps {
  activePage?: PageId;
  prevPage?: PageId;
  transitionKey?: string;
  directionOverride?: 1 | -1;
  scrollResetOnChange?: boolean;
  className?: string;
  children: React.ReactNode;
}

interface TransitionCustom {
  direction: 1 | -1;
  isMobile: boolean;
  reduced: boolean;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const pageVariants = {
  enter: ({ direction, isMobile, reduced }: TransitionCustom) =>
    reduced
      ? {
          opacity: 0,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'none',
        }
      : isMobile
      ? {
          opacity: 0,
          x: direction * 24,
          y: 0,
          scale: 0.95,
          filter: 'blur(4px)',
        }
      : {
          opacity: 0,
          x: 0,
          y: direction * 14,
          scale: 0.95,
          filter: 'blur(4px)',
        },
  center: ({ reduced }: TransitionCustom) =>
    reduced
      ? {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'none',
          transition: { opacity: { duration: 0.16, ease: EASE_OUT } },
        }
      : {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          filter: 'none',
          transition: {
            x: { type: 'spring' as const, stiffness: 420, damping: 28, mass: 0.8 },
            y: { type: 'spring' as const, stiffness: 420, damping: 28, mass: 0.8 },
            scale: { type: 'spring' as const, stiffness: 420, damping: 26, mass: 0.8 },
            opacity: { duration: 0.18, ease: EASE_OUT },
            filter: { duration: 0.2, ease: EASE_OUT },
          },
        },
  exit: ({ direction, isMobile, reduced }: TransitionCustom) =>
    reduced
      ? {
          opacity: 0,
          pointerEvents: 'none' as const,
          transition: { opacity: { duration: 0.11, ease: EASE_OUT } },
        }
      : isMobile
      ? {
          opacity: 0,
          x: direction * -18,
          y: 0,
          scale: 0.95,
          filter: 'blur(2px)',
          pointerEvents: 'none' as const,
          transition: {
            x: { duration: 0.14, ease: EASE_OUT },
            scale: { duration: 0.14, ease: EASE_OUT },
            opacity: { duration: 0.12, ease: EASE_OUT },
            filter: { duration: 0.12, ease: EASE_OUT },
          },
        }
      : {
          opacity: 0,
          x: 0,
          y: direction * -10,
          scale: 0.95,
          filter: 'blur(2px)',
          pointerEvents: 'none' as const,
          transition: {
            y: { duration: 0.14, ease: EASE_OUT },
            scale: { duration: 0.14, ease: EASE_OUT },
            opacity: { duration: 0.12, ease: EASE_OUT },
            filter: { duration: 0.12, ease: EASE_OUT },
          },
        },
};

export const PageTransition: React.FC<PageTransitionProps> = ({
  activePage = 'uikit',
  prevPage = 'uikit',
  transitionKey,
  directionOverride,
  scrollResetOnChange = true,
  className = 'flex-1 min-h-0 flex flex-col w-full',
  children,
}) => {
  const isMobile = useIsMobile();
  const prefersReduced = Boolean(useReducedMotion());
  const key = transitionKey ?? activePage;
  const direction = directionOverride ?? getPageDirection(prevPage, activePage, isMobile);
  const prevKeyRef = useRef(key);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  useEffect(() => {
    if (scrollResetOnChange && isMobile && typeof window !== 'undefined' && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [key, isMobile, scrollResetOnChange]);

  return (
    <motion.div
      key={key}
      custom={{ direction, isMobile, reduced: prefersReduced }}
      variants={pageVariants}
      initial={hasMountedRef.current ? 'enter' : false}
      animate="center"
      onAnimationComplete={(definition) => {
        if (definition === 'center' && prevKeyRef.current !== key) {
          prevKeyRef.current = key;
          playUiMotionSound('land', true);
        }
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
