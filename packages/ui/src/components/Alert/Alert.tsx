import { forwardRef, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import { StatusIcon } from '../StatusIcon';
import './Alert.css';

export type AlertVariant = 'info' | 'success' | 'warn' | 'danger' | 'neutral';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Intent. `info` uses the accent tint; only `danger` announces assertively (role="alert"), the rest are role="status". */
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
  /**
   * Where focus goes when the alert is dismissed while focus is inside it (e.g. on the × button), so it does not
   * fall back to <body> when the parent removes the alert. Point it at the control that revealed the alert or the
   * next logical element.
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
  /** Trailing slot, e.g. a ghost or secondary Button. */
  action?: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The first focusable element after `root` in document order, else the last one before it. */
function nearestFocusable(root: Element): HTMLElement | null {
  const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !root.contains(el) && el.getClientRects().length > 0,
  );
  const after = all.find((el) => root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (after) return after;
  const before = all.filter((el) => root.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING);
  return before[before.length - 1] ?? null;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { variant = 'info', title, icon, banner = false, dismissible = false, onDismiss, returnFocusRef, action, role, className, children, ...rest },
  ref,
) {
  const resolvedRole = role ?? (variant === 'danger' ? 'alert' : 'status');
  // The icon grows with the content, as in Toast: a title with a message → sm (24), anything less → xs (20).
  const iconSize = title && children && !banner ? 'sm' : 'xs';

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
        <button
          type="button"
          className="ds-alert__dismiss"
          aria-label="Dismiss"
          onClick={(event) => {
            const root = event.currentTarget.closest('.ds-alert');
            // Focus must not fall to <body> when the alert goes (2.4.3): use returnFocusRef, else the next
            // focusable element after the alert, else the one before it.
            const target = returnFocusRef?.current ?? (root ? nearestFocusable(root) : null);
            if (target && root?.contains(document.activeElement)) target.focus();
            onDismiss?.();
          }}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
});
