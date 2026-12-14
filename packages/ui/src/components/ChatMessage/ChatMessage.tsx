import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { DynamicIcon } from '../DynamicIcon';
import { Icon } from '../Icon';
import '../Input/Input.css';
import './ChatMessage.css';

export type ChatMessageFrom = 'user' | 'assistant' | 'system';
export type ChatMessageVariant = 'bubble' | 'plain';
export type ChatMessageSize = 'sm' | 'md';
/**
 * pending: waiting for the first token (typing dots) · streaming: text is arriving (a blinking caret follows it) ·
 * complete: finished · error: the reply failed (`error` text is shown with an icon).
 */
export type ChatMessageStatus = 'pending' | 'streaming' | 'complete' | 'error';

export interface ChatMessageProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Who wrote it. Users sit on the right in a bubble; the assistant and system notes sit on the left. */
  from?: ChatMessageFrom;
  /** Display name ("You", "Assistant", "Atlas"). Labels the message for screen readers. */
  name?: string;
  /**
   * Leading avatar: any node (an `<Avatar>`). Assistant messages default to the AI mark; pass `null` to hide it.
   * User messages have none unless given.
   */
  avatar?: ReactNode;
  /** Visible time, e.g. "10:24". */
  timestamp?: ReactNode;
  /** Machine-readable time for the `<time>` element (ISO string). */
  dateTime?: string;
  /** Show the name and time row. Defaults to on for the assistant, off (screen-reader only) for the user. */
  showHeader?: boolean;
  status?: ChatMessageStatus;
  /** Shown with a warning icon when `status="error"`. */
  error?: ReactNode;
  /** Slot above the body, for a `<Reasoning>` disclosure or `<AgentSteps>`. */
  reasoning?: ReactNode;
  /** Slot under the body, for `<SourceList>` or attachments. */
  footer?: ReactNode;
  /** Slot at the very end, for `<MessageActions>`. */
  actions?: ReactNode;
  /** bubble: tinted rounded fill · plain: text on the page. Defaults to bubble for the user, plain otherwise. */
  variant?: ChatMessageVariant;
  /** Density: sm tightens spacing and uses a 24px avatar. Text stays 14px. */
  size?: ChatMessageSize;
  /** Label for the typing indicator while `status="pending"`. */
  pendingLabel?: string;
}

const DEFAULT_NAME: Record<ChatMessageFrom, string> = { user: 'You', assistant: 'Assistant', system: 'System' };

/**
 * One message in a conversation. Put the body (text, Markdown output, code) in `children`; it is rendered as-is.
 * Compose it with `ChatThread`, `Reasoning`, `SourceList` and `MessageActions`.
 */
export const ChatMessage = forwardRef<HTMLElement, ChatMessageProps>(function ChatMessage(
  {
    from = 'assistant',
    name,
    avatar,
    timestamp,
    dateTime,
    showHeader,
    status = 'complete',
    error,
    reasoning,
    footer,
    actions,
    variant,
    size = 'md',
    pendingLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const nameId = `ds-chat-message-${useId()}`;
  const displayName = name ?? DEFAULT_NAME[from];
  const look = variant ?? (from === 'user' ? 'bubble' : 'plain');
  const headerVisible = showHeader ?? from !== 'user';
  const busy = status === 'pending' || status === 'streaming';

  const avatarNode =
    avatar === undefined ? (
      from === 'assistant' ? (
        <span className="ds-chat-message__mark">
          <Icon name="stars" size={size === 'sm' ? 'xs' : 'sm'} />
        </span>
      ) : null
    ) : (
      avatar
    );

  return (
    <article
      ref={ref}
      className={cx(
        'ds-chat-message',
        `ds-chat-message--${from}`,
        `ds-chat-message--${look}`,
        `ds-chat-message--${size}`,
        status !== 'complete' && `ds-chat-message--${status}`,
        className,
      )}
      aria-labelledby={nameId}
      aria-busy={busy || undefined}
      {...rest}
    >
      {avatarNode && (
        <div className="ds-chat-message__avatar" aria-hidden="true">
          {avatarNode}
        </div>
      )}
      <div className="ds-chat-message__main">
        <header className={cx('ds-chat-message__header', !headerVisible && 'ds-visually-hidden')}>
          <span id={nameId} className="ds-chat-message__name">
            {displayName}
          </span>
          {timestamp && (
            <time className="ds-chat-message__time" dateTime={dateTime}>
              {timestamp}
            </time>
          )}
        </header>
        {reasoning && <div className="ds-chat-message__reasoning">{reasoning}</div>}
        {(status === 'pending' || children != null) && (
          <div className="ds-chat-message__body">
            {status === 'pending' ? (
              <DynamicIcon variant="typing" label={pendingLabel ?? `${displayName} is typing`} />
            ) : (
              children
            )}
            {status === 'streaming' && <span className="ds-chat-message__caret" aria-hidden="true" />}
          </div>
        )}
        {status === 'error' && (
          <p className="ds-chat-message__error">
            <Icon name="danger-circle" size="sm" />
            <span>{error ?? 'Something went wrong. Try again.'}</span>
          </p>
        )}
        {footer && <div className="ds-chat-message__footer">{footer}</div>}
        {actions && <div className="ds-chat-message__actions">{actions}</div>}
      </div>
    </article>
  );
});
