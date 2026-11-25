import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import { StatusIcon } from '../StatusIcon';
import './Alert.css';

export type AlertVariant = 'info' | 'success' | 'warn' | 'danger' | 'neutral';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Intent. `info` uses the accent tint; `warn` and `danger` announce assertively (role="alert"). */
  variant?: AlertVariant;
  /** Optional bold heading above the message. */
  title?: ReactNode;
  /**
   * Replaces the status icon. Leave it out for the shared StatusIcon of the variant; pass `null` to hide it.
   * A custom node is drawn bare, in the variant's colour.
   */
  icon?: ReactNode;
  /**
   * Ribbon style for the top of a product (or a section): full width edge to edge, no corner radius, only a
   * bottom edge, and the title and message on one line. Pair with `action` and `dismissible`.
   */
  banner?: boolean;
  /** Shows a × button that calls `onDismiss`. The parent owns visibility. */
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Trailing slot, e.g. a ghost or secondary Button. */
  action?: ReactNode;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant = 'info', title, icon, banner = false, dismissible = false, onDismiss, action, role, className, children, ...rest },
  ref,
) {
  const resolvedRole = role ?? (variant === 'danger' || variant === 'warn' ? 'alert' : 'status');
  // The icon grows with the content, as in Toast: a title with a message → md, anything less → sm.
  const iconSize = title && children && !banner ? 'md' : 'sm';

  return (
    <div
      ref={ref}
      role={resolvedRole}
      className={cx(
        'ds-alert',
        `ds-alert--${variant}`,
        title && !banner && 'ds-alert--titled',
        banner && 'ds-alert--banner',
        className,
      )}
      {...rest}
    >
      {icon === undefined ? (
        <StatusIcon variant={variant} size={iconSize} className="ds-alert__icon" />
      ) : (
        icon && (
          <span className="ds-alert__icon ds-alert__icon--custom" aria-hidden="true">
            {icon}
          </span>
        )
      )}
      <div className="ds-alert__body">
        {title && <div className="ds-alert__title">{title}</div>}
        {children && <div className="ds-alert__message">{children}</div>}
      </div>
      {action && <div className="ds-alert__action">{action}</div>}
      {dismissible && (
        <button type="button" className="ds-alert__dismiss" aria-label="Dismiss" onClick={onDismiss}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
});
