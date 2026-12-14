import { forwardRef, type HTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../Icon';
import './StatusIcon.css';

export type StatusIconVariant = 'neutral' | 'info' | 'success' | 'warn' | 'danger';
export type StatusIconSize = 'xs' | 'sm' | 'md' | 'lg';

export interface StatusIconProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  variant?: StatusIconVariant;
  /** xs 20 / 12 · sm 24 / 12 · md 26 / 16 · lg 32 / 20 (disc / glyph). md matches a small ButtonIcon. */
  size?: StatusIconSize;
  /** Overrides the variant's glyph. */
  icon?: IconName;
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  label?: string;
}

// Plain Solar glyphs: the solid disc behind them carries the status colour.
const GLYPHS: Record<StatusIconVariant, IconName> = {
  neutral: 'info',
  info: 'info',
  success: 'check',
  warn: 'alert',
  danger: 'close',
};

/**
 * The shared status mark for overlays and messages (Toast, Prompt, and any banner or notice): a flat solid
 * disc in the status colour with a plain on-colour glyph. No border, glow or gradient.
 */
export const StatusIcon = forwardRef<HTMLSpanElement, StatusIconProps>(function StatusIcon(
  { variant = 'info', size = 'md', icon, label, className, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('ds-status-icon', `ds-status-icon--${variant}`, `ds-status-icon--${size}`, className)}
      {...rest}
    >
      <Icon name={icon ?? GLYPHS[variant]} />
    </span>
  );
});
