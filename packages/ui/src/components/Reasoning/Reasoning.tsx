import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../utils/useControllableState';
import { Icon } from '../Icon';
import './Reasoning.css';

export type ReasoningStatus = 'thinking' | 'done';
export type ReasoningSize = 'sm' | 'md';
export type ReasoningVariant = 'plain' | 'framed';

export interface ReasoningProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** thinking: animated AI ring and "Thinking…" · done: "Thought for {duration}s". */
  status?: ReasoningStatus;
  /** Seconds spent thinking, for the done label. */
  duration?: number;
  /** Override the trigger text (e.g. "Searching 12 sources…"). */
  title?: ReactNode;
  /** The reasoning text or steps. Without children the trigger is a plain label, not a button. */
  children?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** plain: a quiet line with an indented panel · framed: a subtle tinted block. */
  variant?: ReasoningVariant;
  /** sm: 12px trigger text · md: 14px. */
  size?: ReasoningSize;
}

const formatDuration = (seconds: number) =>
  seconds < 60 ? `${Math.max(1, Math.round(seconds))}s` : `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;

/**
 * A collapsible "Thinking…" / "Thought for 4s" disclosure for a model's reasoning, tool searches or chain of steps.
 * While thinking, the label shimmers in the AI gradient beside a spinning AI ring.
 */
export const Reasoning = forwardRef<HTMLDivElement, ReasoningProps>(function Reasoning(
  {
    status = 'done',
    duration,
    title,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    variant = 'plain',
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  const panelId = `ds-reasoning-${useId()}`;
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const thinking = status === 'thinking';
  const text =
    title ?? (thinking ? 'Thinking…' : duration !== undefined ? `Thought for ${formatDuration(duration)}` : 'Thought process');
  const hasPanel = children != null && children !== false;

  const label = (
    <>
      <span className="ds-reasoning__mark" aria-hidden="true">
        {thinking ? <span className="ds-reasoning__ring" /> : <Icon name="lightbulb" size="sm" />}
      </span>
      <span className="ds-reasoning__label">{text}</span>
    </>
  );

  return (
    <div
      ref={ref}
      className={cx(
        'ds-reasoning',
        `ds-reasoning--${variant}`,
        `ds-reasoning--${size}`,
        thinking && 'ds-reasoning--thinking',
        isOpen && hasPanel && 'ds-reasoning--open',
        className,
      )}
      {...rest}
    >
      {hasPanel ? (
        <button
          type="button"
          className="ds-reasoning__trigger"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setOpen(!isOpen)}
        >
          {label}
          <Icon name="alt-arrow-down" size="sm" className="ds-reasoning__chevron" />
        </button>
      ) : (
        <div className="ds-reasoning__trigger ds-reasoning__trigger--static">{label}</div>
      )}
      {hasPanel && (
        <div id={panelId} className="ds-reasoning__panel" hidden={!isOpen}>
          {children}
        </div>
      )}
    </div>
  );
});
