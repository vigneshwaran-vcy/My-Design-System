import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, iconNames, type IconName } from '../Icon';
import './Button.css';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'ghost'
  | 'danger'
  | 'positive'
  | 'warning'
  | 'lavender'
  | 'secondary-accent'
  | 'secondary-positive'
  | 'secondary-warning'
  | 'secondary-danger'
  | 'secondary-lavender';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and ignores clicks while staying focusable. */
  loading?: boolean;
  fullWidth?: boolean;
  /**
   * Makes this a toggle button: `true`/`false` set `aria-pressed` and the selected look.
   * Leave undefined for a plain action button.
   */
  selected?: boolean;
  /**
   * Front slot, before the label: an icon name (`"add"`) or any node. Sized to the button, hidden from screen
   * readers, and the loading spinner takes its place.
   */
  leadingIcon?: IconName | ReactNode;
  /** Tail slot, after the label: an icon name (`"alt-arrow-down"`) or any node. Hidden while loading. */
  trailingIcon?: IconName | ReactNode;
}

const ICONS = new Set<string>(iconNames);
/** A known icon name becomes an <Icon>; anything else is rendered as given. */
const slot = (value: IconName | ReactNode): ReactNode =>
  typeof value === 'string' && ICONS.has(value) ? <Icon name={value as IconName} /> : value;
const filled = (value: ReactNode) => value !== undefined && value !== null && value !== false && value !== '';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    fullWidth = false,
    selected,
    leadingIcon,
    trailingIcon,
    type = 'button',
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  const leading = filled(leadingIcon as ReactNode) ? slot(leadingIcon) : null;
  const trailing = filled(trailingIcon as ReactNode) && !loading ? slot(trailingIcon) : null;
  const hasLabel = filled(children);
  // No label: a square icon-only button, named by aria-label (prefer ButtonIcon, which requires a label).
  const iconOnly = !hasLabel && (leading !== null || trailing !== null || loading);

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    // `aria-disabled` (or loading) keeps the button focusable but inert.
    if (loading || event.currentTarget.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        'ds-button',
        variant.startsWith('secondary-') && 'ds-button--secondary',
        `ds-button--${variant}`,
        `ds-button--${size}`,
        fullWidth && 'ds-button--full-width',
        (leading !== null || loading) && hasLabel && 'ds-button--with-leading',
        trailing !== null && hasLabel && 'ds-button--with-trailing',
        iconOnly && 'ds-button--icon-only',
        loading && 'ds-button--loading',
        className,
      )}
      aria-pressed={selected}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={handleClick}
      {...rest}
    >
      {loading ? (
        <span className="ds-button__spinner" aria-hidden="true" />
      ) : (
        leading !== null && (
          <span className="ds-button__icon ds-button__icon--leading" aria-hidden="true">
            {leading}
          </span>
        )
      )}
      {hasLabel && <span className="ds-button__label">{children}</span>}
      {trailing !== null && (
        <span className="ds-button__icon ds-button__icon--trailing" aria-hidden="true">
          {trailing}
        </span>
      )}
    </button>
  );
});
