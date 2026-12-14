import { createElement, forwardRef, useEffect, useId, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button';
import { Icon, type IconName } from '../Icon';
import './ApprovalRequest.css';

export type ApprovalStatus = 'pending' | 'approved' | 'denied';
export type ApprovalRequestSize = 'sm' | 'md';
export type ApprovalRequestVariant = 'ai' | 'outlined';

export interface ApprovalRequestProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The question, e.g. "Send this email to 3 recipients?" */
  title: ReactNode;
  /** What will happen and why it needs a person. */
  description?: ReactNode;
  /** The tool or action the agent wants to run, shown as code ("gmail.send"). */
  tool?: string;
  /** Arguments or a preview of the action. Strings render in a code block. */
  details?: ReactNode;
  status?: ApprovalStatus;
  onApprove?: () => void;
  onDeny?: () => void;
  /** Shows a spinner on Approve while the action starts. */
  approving?: boolean;
  approveLabel?: string;
  denyLabel?: string;
  /** Result line after a decision. */
  approvedText?: ReactNode;
  deniedText?: ReactNode;
  /** Leading icon in the tile; a Solar name or node. */
  icon?: IconName | ReactNode;
  /** Heading level of the title (2–6), so it fits the page outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** ai: surface with the 1px AI-gradient edge · outlined: surface with a neutral ring. */
  variant?: ApprovalRequestVariant;
  /** Padding sm 12 · md 16; button size sm 26 · md 32. */
  size?: ApprovalRequestSize;
}

/**
 * An agent asking permission before it acts: what it wants to do, the details, and Deny / Approve. After a decision
 * the buttons give way to a result line, which takes focus so keyboard users are not dropped.
 */
export const ApprovalRequest = forwardRef<HTMLElement, ApprovalRequestProps>(function ApprovalRequest(
  {
    title,
    description,
    tool,
    details,
    status = 'pending',
    onApprove,
    onDeny,
    approving = false,
    approveLabel = 'Approve',
    denyLabel = 'Deny',
    approvedText = 'Approved',
    deniedText = 'Denied',
    icon = 'shield-warning',
    headingLevel = 3,
    variant = 'ai',
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  const id = useId();
  const titleId = `ds-approval-${id}-title`;
  const descId = description ? `ds-approval-${id}-desc` : undefined;
  const resultRef = useRef<HTMLParagraphElement>(null);
  const decidedHere = useRef(false);

  // Move focus to the result only when the decision was made with this card's buttons (not on first render).
  useEffect(() => {
    if (status !== 'pending' && decidedHere.current) {
      decidedHere.current = false;
      resultRef.current?.focus();
    }
  }, [status]);

  const decide = (handler?: () => void) => () => {
    decidedHere.current = true;
    handler?.();
  };

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      className={cx(
        'ds-approval-request',
        `ds-approval-request--${variant}`,
        `ds-approval-request--${size}`,
        `ds-approval-request--${status}`,
        className,
      )}
      {...rest}
    >
      <div className="ds-approval-request__header">
        <span className="ds-approval-request__icon" aria-hidden="true">
          {typeof icon === 'string' ? <Icon name={icon as IconName} size={size === 'sm' ? 'sm' : 'md'} /> : icon}
        </span>
        <div className="ds-approval-request__heading">
          {createElement(`h${headingLevel}`, { id: titleId, className: 'ds-approval-request__title' }, title)}
          {description && (
            <p id={descId} className="ds-approval-request__description">
              {description}
            </p>
          )}
        </div>
      </div>
      {(tool || details != null) && (
        <div className="ds-approval-request__details">
          {tool && (
            <p className="ds-approval-request__tool">
              <Icon name="programming" size="xs" />
              <code>{tool}</code>
            </p>
          )}
          {typeof details === 'string' ? (
            <pre className="ds-approval-request__code" tabIndex={0}>
              <code>{details}</code>
            </pre>
          ) : (
            details
          )}
        </div>
      )}
      {status === 'pending' ? (
        <div className="ds-approval-request__actions">
          <Button variant="secondary" size={size} onClick={decide(onDeny)} disabled={approving}>
            {denyLabel}
          </Button>
          <Button variant="primary" size={size} onClick={decide(onApprove)} loading={approving}>
            {approveLabel}
          </Button>
        </div>
      ) : (
        <p ref={resultRef} className="ds-approval-request__result" tabIndex={-1} role="status">
          <Icon name={status === 'approved' ? 'check-circle' : 'close-circle'} size="sm" />
          <span>{status === 'approved' ? approvedText : deniedText}</span>
        </p>
      )}
    </section>
  );
});
