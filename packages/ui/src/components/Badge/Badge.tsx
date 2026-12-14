import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import './Badge.css';

export type BadgeVariant = 'neutral' | 'accent' | 'success' | 'warn' | 'danger' | 'outline' | 'ai';
export type BadgeAppearance = 'subtle' | 'solid';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Colour intent. `outline` is a neutral ring with no fill. `ai` marks AI-generated content: the AI tint with
   * gradient text, in both appearances (white text on the AI gradient would fail contrast at its light sky end).
   */
  variant?: BadgeVariant;
  /** `subtle` = tinted fill with coloured text; `solid` = full colour fill with on-colour text. */
  appearance?: BadgeAppearance;
  size?: BadgeSize;
  /** Leading status dot in the variant colour. */
  dot?: boolean;
  /** Decorative leading icon (hidden from assistive tech). */
  icon?: ReactNode;
}

/** A static status or count label. For a removable value (a filter, tag or recipient) use Pill. */

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    variant = 'neutral',
    appearance = 'subtle',
    size = 'md',
    dot = false,
    icon,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <span
      ref={ref}
      className={cx(
        'ds-badge',
        `ds-badge--${variant}`,
        `ds-badge--${appearance}`,
        `ds-badge--${size}`,
        className,
      )}
      {...rest}
    >
      {dot && <span className="ds-badge__dot" aria-hidden="true" />}
      {icon && (
        <span className="ds-badge__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ds-badge__label">{children}</span>
    </span>
  );
});
