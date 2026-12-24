import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

interface DigitColumnProps {
  digit: number;
  reduced: boolean;
}

const DigitColumn: React.FC<DigitColumnProps> = ({ digit, reduced }) => {
  if (reduced) {
    return (
      <motion.span
        key={digit}
        initial={{ opacity: 0.35 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
        className="inline-block w-[0.64em] text-center"
      >
        {digit}
      </motion.span>
    );
  }

  return (
    <span
      className="relative inline-flex h-[1.15em] w-[0.64em] overflow-hidden align-top"
      aria-hidden="true"
    >
      <motion.span
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={{ type: 'spring', stiffness: 360, damping: 28, mass: 0.72 }}
        className="flex flex-col will-change-transform"
        style={{ height: '1000%' }}
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            className="flex h-[10%] items-center justify-center leading-none"
          >
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  );
};

export interface RollingNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  locale?: string;
  forceReducedMotion?: boolean;
  className?: string;
}

/**
 * Odometer-style rolling number component.
 * Individual digits roll vertically via spring physics while preserving tabular alignment.
 * Automatically swaps spatial rolling for a subtle opacity fade under reduced motion.
 */
export const RollingNumber: React.FC<RollingNumberProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  locale = 'en-US',
  forceReducedMotion = false,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const reduced = Boolean(forceReducedMotion || prefersReduced);

  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  const chars = formatted.split('');

  return (
    <span
      className={`inline-flex items-baseline tabular-nums font-semibold tracking-tight ${className}`.trim()}
      aria-label={`${prefix}${formatted}${suffix}`}
    >
      {prefix && (
        <span aria-hidden="true" className="select-none">
          {prefix}
        </span>
      )}
      <span className="inline-flex items-baseline" aria-hidden="true">
        {chars.map((char, idx) => {
          const isDigit = char >= '0' && char <= '9';
          // Anchor key from right so adding/removing leading digits preserves existing column reels
          const slotKey = `slot-${chars.length - idx}`;
          if (isDigit) {
            return <DigitColumn key={slotKey} digit={Number(char)} reduced={reduced} />;
          }
          return (
            <span key={slotKey} className="inline-block leading-none">
              {char}
            </span>
          );
        })}
      </span>
      {suffix && (
        <span aria-hidden="true" className="select-none">
          {suffix}
        </span>
      )}
    </span>
  );
};
