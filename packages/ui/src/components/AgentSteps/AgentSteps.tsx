import { forwardRef, useId, type HTMLAttributes, type LiHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../utils/useControllableState';
import { Icon, type IconName } from '../Icon';
import '../Input/Input.css';
import './AgentSteps.css';

export type AgentStepStatus = 'pending' | 'running' | 'done' | 'error' | 'skipped';
export type AgentStepsSize = 'sm' | 'md';
export type AgentStepsVariant = 'plain' | 'framed';

export interface AgentStepsProps extends HTMLAttributes<HTMLOListElement> {
  /** Accessible name of the list, e.g. "Agent run". */
  label?: string;
  /** plain: on the page · framed: a surface panel with a ring edge. */
  variant?: AgentStepsVariant;
  /** Row density: sm 26 · md 32. */
  size?: AgentStepsSize;
  children?: ReactNode;
}

export interface AgentStepProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'title'> {
  /** Plain text keeps the status announcement readable ("Search the web: done"). */
  title: ReactNode;
  status?: AgentStepStatus;
  /** Muted second line: what the step does or found. */
  description?: ReactNode;
  /** Right-aligned metadata, e.g. "1.2s" or "3 results". */
  meta?: ReactNode;
  /** The tool's icon, shown before the title (Solar name or node). */
  icon?: IconName | ReactNode;
  /** Tool input, e.g. arguments as JSON. Strings render in a code block. */
  input?: ReactNode;
  /** Tool output or error. Strings render in a code block. */
  output?: ReactNode;
  /** Custom details instead of (or after) input and output. */
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  inputLabel?: string;
  outputLabel?: string;
}

export const AGENT_STEP_STATUS_LABEL: Record<AgentStepStatus, string> = {
  pending: 'Pending',
  running: 'Running',
  done: 'Done',
  error: 'Failed',
  skipped: 'Skipped',
};

/** An ordered timeline of agent steps and tool calls. Fill it with `AgentStep`s. */
export const AgentSteps = forwardRef<HTMLOListElement, AgentStepsProps>(function AgentSteps(
  { label = 'Agent steps', variant = 'plain', size = 'md', className, children, ...rest },
  ref,
) {
  return (
    <ol
      ref={ref}
      aria-label={label}
      className={cx('ds-agent-steps', `ds-agent-steps--${variant}`, `ds-agent-steps--${size}`, className)}
      {...rest}
    >
      {children}
    </ol>
  );
});

const block = (content: ReactNode) =>
  typeof content === 'string' || typeof content === 'number' ? (
    // Focusable so long output can be scrolled from the keyboard.
    <pre className="ds-agent-steps__code" tabIndex={0}>
      <code>{content}</code>
    </pre>
  ) : (
    content
  );

const STATUS_ICON: Partial<Record<AgentStepStatus, IconName>> = {
  done: 'check',
  error: 'close',
  skipped: 'minus',
};

/**
 * One step or tool call: a status marker on the rail, the title and metadata, and, when it has input, output or
 * children, a disclosure that reveals them. Status is shown by the marker and spoken as text; changes are announced.
 */
export const AgentStep = forwardRef<HTMLLIElement, AgentStepProps>(function AgentStep(
  {
    title,
    status = 'pending',
    description,
    meta,
    icon,
    input,
    output,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    inputLabel = 'Input',
    outputLabel = 'Output',
    className,
    ...rest
  },
  ref,
) {
  const panelId = `ds-agent-step-${useId()}`;
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const hasDetails = input != null || output != null || (children != null && children !== false);
  const statusText = AGENT_STEP_STATUS_LABEL[status];
  const titleText = typeof title === 'string' ? title : '';
  const glyph = STATUS_ICON[status];

  const head = (
    <>
      {icon && (
        <span className="ds-agent-steps__tool" aria-hidden="true">
          {typeof icon === 'string' ? <Icon name={icon as IconName} size="sm" /> : icon}
        </span>
      )}
      <span className="ds-agent-steps__title">{title}</span>
      <span className="ds-visually-hidden">, {statusText}</span>
      {meta && <span className="ds-agent-steps__meta">{meta}</span>}
      {hasDetails && <Icon name="alt-arrow-down" size="sm" className="ds-agent-steps__chevron" />}
    </>
  );

  return (
    <li
      ref={ref}
      className={cx('ds-agent-steps__step', `ds-agent-steps__step--${status}`, isOpen && hasDetails && 'ds-agent-steps__step--open', className)}
      {...rest}
    >
      <span className="ds-agent-steps__marker" aria-hidden="true">
        {status === 'running' ? <span className="ds-agent-steps__ring" /> : glyph ? <Icon name={glyph} size="xs" /> : null}
      </span>
      <div className="ds-agent-steps__content">
        {hasDetails ? (
          <button
            type="button"
            className="ds-agent-steps__head"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={() => setOpen(!isOpen)}
          >
            {head}
          </button>
        ) : (
          <div className="ds-agent-steps__head ds-agent-steps__head--static">{head}</div>
        )}
        {description && <p className="ds-agent-steps__description">{description}</p>}
        {hasDetails && (
          <div id={panelId} className="ds-agent-steps__panel" hidden={!isOpen}>
            {input != null && (
              <div className="ds-agent-steps__section">
                <p className="ds-agent-steps__section-label">{inputLabel}</p>
                {block(input)}
              </div>
            )}
            {output != null && (
              <div className="ds-agent-steps__section">
                <p className="ds-agent-steps__section-label">{outputLabel}</p>
                {block(output)}
              </div>
            )}
            {children}
          </div>
        )}
        {/* Polite status, so a running step finishing is heard without moving focus. */}
        <span className="ds-visually-hidden" role="status">
          {status === 'pending' ? '' : titleText ? `${titleText}: ${statusText}` : statusText}
        </span>
      </div>
    </li>
  );
});
