import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { ButtonIcon } from '../ButtonIcon';
import '../Input/Input.css';
import './MessageActions.css';

export type MessageFeedback = 'up' | 'down' | null;
export type MessageActionsSize = 'sm' | 'md';
export type MessageActionsVariant = 'bare' | 'framed';

export interface MessageActionsProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the toolbar. */
  label?: string;
  /** Text to copy. Adds a Copy button that writes it to the clipboard and confirms with "Copied". */
  copyText?: string;
  /** Called after a copy (or instead of the clipboard write when `copyText` is not set). Adds the Copy button. */
  onCopy?: () => void;
  /** Adds a Regenerate button. */
  onRegenerate?: () => void;
  /** Adds an Edit button (for user messages). */
  onEdit?: () => void;
  /** Thumbs up / down, controlled. Adds the two feedback toggles when `onFeedbackChange` is set. */
  feedback?: MessageFeedback;
  defaultFeedback?: MessageFeedback;
  /** Called with the new value; pressing the active thumb again clears it (null). */
  onFeedbackChange?: (value: MessageFeedback) => void;
  /** Announced after feedback is given. */
  feedbackThanks?: string;
  /** Extra `ButtonIcon`s (read aloud, share…), placed after the built-in actions. */
  children?: ReactNode;
  copyLabel?: string;
  copiedLabel?: string;
  regenerateLabel?: string;
  editLabel?: string;
  goodLabel?: string;
  badLabel?: string;
  /** Button size: sm 26 · md 32 (both meet the 24px target size). */
  size?: MessageActionsSize;
  /** bare: icons only · framed: a small surface strip with a ring edge. */
  variant?: MessageActionsVariant;
}

const FOCUSABLE = 'button:not(:disabled), a[href]';

/**
 * The row of actions under a chat message: copy, regenerate, edit, thumbs up / down and any extras. A toolbar with
 * one Tab stop; arrow keys, Home and End move between the buttons.
 */
export const MessageActions = forwardRef<HTMLDivElement, MessageActionsProps>(function MessageActions(
  {
    label = 'Message actions',
    copyText,
    onCopy,
    onRegenerate,
    onEdit,
    feedback,
    defaultFeedback = null,
    onFeedbackChange,
    feedbackThanks = 'Thanks for your feedback',
    children,
    copyLabel = 'Copy',
    copiedLabel = 'Copied',
    regenerateLabel = 'Regenerate',
    editLabel = 'Edit',
    goodLabel = 'Good response',
    badLabel = 'Bad response',
    size = 'sm',
    variant = 'bare',
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const [internalFeedback, setInternalFeedback] = useState<MessageFeedback>(defaultFeedback);
  const [announcement, setAnnouncement] = useState('');
  const current = feedback !== undefined ? feedback : internalFeedback;

  const setRefs = useCallback(
    (node: HTMLDivElement | null) => {
      toolbarRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const items = () => [...(toolbarRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];

  // Roving tabindex: only the active button is in the Tab order. Re-applied after every render (children may change).
  useLayoutEffect(() => {
    const all = items();
    const index = Math.min(active, all.length - 1);
    all.forEach((el, i) => el.setAttribute('tabindex', i === index ? '0' : '-1'));
  });

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    try {
      if (copyText !== undefined) await navigator.clipboard?.writeText(copyText);
      onCopy?.();
      setCopied(true);
      setAnnouncement('Copied to clipboard');
    } catch {
      setAnnouncement('Could not copy');
    }
  };

  const rate = (value: 'up' | 'down') => {
    const next = current === value ? null : value;
    if (feedback === undefined) setInternalFeedback(next);
    onFeedbackChange?.(next);
    setAnnouncement(next ? feedbackThanks : '');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const all = items();
    const index = all.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % all.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + all.length) % all.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = all.length - 1;
    else return;
    event.preventDefault();
    setActive(next);
    all[next].focus();
  };

  const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
    const index = items().indexOf(event.target as HTMLElement);
    if (index >= 0 && index !== active) setActive(index);
  };

  const showCopy = copyText !== undefined || Boolean(onCopy);
  const showFeedback = Boolean(onFeedbackChange) || feedback !== undefined;

  return (
    <div
      ref={setRefs}
      role="toolbar"
      aria-label={label}
      className={cx('ds-message-actions', `ds-message-actions--${variant}`, `ds-message-actions--${size}`, className)}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      {...rest}
    >
      {showCopy && (
        <ButtonIcon
          icon={copied ? 'check' : 'copy'}
          label={copied ? copiedLabel : copyLabel}
          size={size} variant="bare"
          onClick={copy}
        />
      )}
      {onEdit && <ButtonIcon icon="pen" label={editLabel} size={size} variant="bare" onClick={onEdit} />}
      {onRegenerate && <ButtonIcon icon="restart" label={regenerateLabel} size={size} variant="bare" onClick={onRegenerate} />}
      {showFeedback && (
        <>
          <ButtonIcon
            icon="like"
            label={goodLabel}
            size={size} variant="bare"
            selected={current === 'up'}
            onClick={() => rate('up')}
          />
          <ButtonIcon
            icon="dislike"
            label={badLabel}
            size={size} variant="bare"
            selected={current === 'down'}
            onClick={() => rate('down')}
          />
        </>
      )}
      {children}
      <span className="ds-visually-hidden" role="status">
        {announcement}
      </span>
    </div>
  );
});
