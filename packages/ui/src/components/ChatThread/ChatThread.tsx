import {
  Children,
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import '../Input/Input.css';
import './ChatThread.css';

export type ChatThreadSize = 'sm' | 'md';
export type ChatThreadVariant = 'plain' | 'framed';

export interface ChatThreadProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the message log. */
  label?: string;
  /**
   * A reply is being generated. Sets `aria-busy` on the log so screen readers wait for the finished reply instead of
   * reading every streamed token, and announces `busyLabel` once.
   */
  busy?: boolean;
  /** Announced politely when `busy` turns on. */
  busyLabel?: string;
  /** Keep the newest message in view while the reader is at the bottom. Scrolling up pauses it. */
  autoScroll?: boolean;
  /** Label of the button that appears when new content arrives while scrolled up. */
  jumpLabel?: string;
  /** Shown when there are no messages (e.g. `<PromptSuggestions>` or an `<EmptyState>`). */
  empty?: ReactNode;
  /** plain: no surface · framed: the tinted frame with an inset surface. */
  variant?: ChatThreadVariant;
  /** Gap between messages: sm 16 · md 24. */
  size?: ChatThreadSize;
}

/** How close to the bottom (px) still counts as "at the bottom". */
const NEAR_BOTTOM = 48;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * The scrolling list of messages in a conversation: a `role="log"` live region that follows new messages while the
 * reader is at the bottom and offers "Jump to latest" when they have scrolled up.
 */
export const ChatThread = forwardRef<HTMLDivElement, ChatThreadProps>(function ChatThread(
  {
    label = 'Conversation',
    busy = false,
    busyLabel = 'Assistant is writing a reply',
    autoScroll = true,
    jumpLabel = 'Jump to latest',
    empty,
    variant = 'plain',
    size = 'md',
    className,
    children,
    ...rest
  },
  ref,
) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  // toArray flattens nested arrays and drops null, undefined and booleans.
  const hasChildren = Children.toArray(children).length > 0;

  const scrollToEnd = useCallback((smooth: boolean) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (smooth && !prefersReducedMotion() && typeof el.scrollTo === 'function') {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    } else {
      el.scrollTop = el.scrollHeight;
    }
    atBottom.current = true;
    setShowJump(false);
  }, []);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight <= NEAR_BOTTOM;
    if (atBottom.current) setShowJump(false);
  };

  // Follow new content (new messages and streamed text) while the reader is at the bottom.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const follow = () => {
      if (atBottom.current && autoScroll) scrollToEnd(false);
      else if (!atBottom.current) setShowJump(true);
    };
    follow();
    const mutations = new MutationObserver(follow);
    mutations.observe(list, { childList: true, subtree: true, characterData: true });
    const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(follow) : null;
    resize?.observe(list);
    return () => {
      mutations.disconnect();
      resize?.disconnect();
    };
  }, [autoScroll, scrollToEnd]);

  useEffect(() => {
    setAnnouncement(busy ? busyLabel : '');
  }, [busy, busyLabel]);

  return (
    <div
      ref={ref}
      className={cx('ds-chat-thread', `ds-chat-thread--${variant}`, `ds-chat-thread--${size}`, className)}
      {...rest}
    >
      <div
        ref={scrollerRef}
        className="ds-chat-thread__scroller"
        role="log"
        aria-label={label}
        aria-busy={busy || undefined}
        // Focusable so keyboard users can scroll the history (2.1.1).
        tabIndex={0}
        onScroll={onScroll}
      >
        <div ref={listRef} className="ds-chat-thread__list">
          {hasChildren ? children : empty && <div className="ds-chat-thread__empty">{empty}</div>}
        </div>
      </div>
      {showJump && (
        <button type="button" className="ds-chat-thread__jump" onClick={() => scrollToEnd(true)}>
          <Icon name="arrow-down" size="sm" />
          {jumpLabel}
        </button>
      )}
      <span className="ds-visually-hidden" role="status">
        {announcement}
      </span>
    </div>
  );
});
