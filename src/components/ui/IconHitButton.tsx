import React from 'react';

export type IconHitMode = 'auto' | 'web-24' | 'ios-44' | 'android-48';

export interface IconHitButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Controls the invisible expanded hit-area dimensions around a visually compact icon:
   * - 'auto': min 24x24 CSS px on fine pointers (web), automatically expands to 44x44px on touch devices
   * - 'web-24': explicit 24x24 CSS px minimum hit area
   * - 'ios-44': explicit 44x44pt touch hit area
   * - 'android-48': explicit 48x48dp touch hit area
   */
  hitMode?: IconHitMode;
  /** Shows a translucent visual guide of the invisible expanded hitbox (useful in UI Kit demos). */
  showHitZone?: boolean;
  label: string;
}

const HIT_SIZE_MAP: Record<Exclude<IconHitMode, 'auto'>, string> = {
  'web-24': 'after:min-w-[24px] after:min-h-[24px]',
  'ios-44': 'after:min-w-[44px] after:min-h-[44px]',
  'android-48': 'after:min-w-[48px] after:min-h-[48px]',
};

/**
 * Keeps icons visually small & crisp while guaranteeing generous hit targets:
 * >= 24x24 CSS px on web and 44pt / 48dp on phones via an invisible centered ::after hit layer.
 */
export const IconHitButton = React.forwardRef<HTMLButtonElement, IconHitButtonProps>(
  (
    {
      hitMode = 'auto',
      showHitZone = false,
      label,
      className = '',
      type = 'button',
      children,
      ...rest
    },
    ref
  ) => {
    const hitClass =
      hitMode === 'auto'
        ? 'icon-hit-target'
        : `relative inline-flex items-center justify-center after:content-[""] after:absolute after:left-1/2 after:top-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:rounded-xl ${HIT_SIZE_MAP[hitMode]}`;

    const debugClass = showHitZone
      ? 'after:border after:border-dashed after:border-[#ee2e65]/75 after:bg-[#ee2e65]/12 dark:after:bg-[#ee2e65]/18 after:pointer-events-none'
      : '';

    return (
      <button
        ref={ref}
        type={type}
        aria-label={label}
        title={rest.title ?? label}
        className={`${hitClass} ${debugClass} cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ee2e65]/40 ${className}`.trim()}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

IconHitButton.displayName = 'IconHitButton';
