import {
  type CSSProperties,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import { StatusIcon } from '../StatusIcon';
import './Toast.css';

export type ToastVariant = 'neutral' | 'success' | 'warn' | 'danger' | 'info';
export type ToastPosition = 'bottom-right' | 'top-right' | 'bottom-center';

export interface ToastAction {
  label: ReactNode;
  onClick: () => void;
}

export interface ToastOptions {
  /** Stable id to update an existing toast in place; generated when omitted. */
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  variant?: ToastVariant;
  /**
   * Auto-dismiss after this many milliseconds. `0` keeps the toast until dismissed.
   * Ignored when `action` is set: a toast with an action never times out (WCAG 2.2.1 Timing Adjustable).
   */
  duration?: number;
  /** One action button. Makes the toast persistent until the action or the close button is used. */
  action?: ToastAction;
}

export interface ToastData extends ToastOptions {
  id: string;
  variant: ToastVariant;
  duration: number;
}

export interface ToastContextValue {
  /** Shows a toast and returns its id. */
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
  toasts: ToastData[];
}

export interface ToastProviderProps {
  children?: ReactNode;
  position?: ToastPosition;
  /** Default auto-dismiss duration in milliseconds for toasts that do not set their own. */
  duration?: number;
  /** Maximum toasts shown at once; the oldest are dropped first. */
  limit?: number;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let counter = 0;

/** Spoken before the title, because the status icon is decorative (`aria-hidden`). */
const SEVERITY: Record<ToastVariant, string | undefined> = {
  neutral: undefined,
  info: 'Info',
  success: 'Success',
  warn: 'Warning',
  danger: 'Error',
};

interface Announcement {
  key: number;
  content: ReactNode;
}

const FOCUSABLE_CLOSE = '.ds-toast__close';

/** Renders `children` plus a fixed notification viewport, and provides `useToast()`. */
export function ToastProvider({ children, position = 'bottom-right', duration = 8000, limit = 5 }: ToastProviderProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);
  // Two live regions that stay mounted for the provider's lifetime (4.1.3): a region added together with its
  // content is often not announced. Each toast() writes its text into one of them.
  const [polite, setPolite] = useState<Announcement | null>(null);
  const [assertive, setAssertive] = useState<Announcement | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  // Where focus was before it entered the toast stack, to return there when the last toast is dismissed (2.4.3).
  const returnFocus = useRef<HTMLElement | null>(null);

  const dismiss = useCallback((id: string) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const dismissAll = useCallback(() => setToasts([]), []);
  const toast = useCallback(
    (options: ToastOptions) => {
      const id = options.id ?? `ds-toast-${++counter}`;
      const next: ToastData = { variant: 'neutral', duration, ...options, id };
      if (next.action) next.duration = 0;
      setToasts((list) => {
        const without = list.filter((t) => t.id !== id);
        return [...without, next].slice(-limit);
      });
      const severity = SEVERITY[next.variant];
      const message: Announcement = {
        key: ++counter,
        content: (
          <>
            {severity && `${severity}: `}
            {next.title}
            {next.description ? <> {next.description}</> : null}
          </>
        ),
      };
      if (next.variant === 'danger') setAssertive(message);
      else setPolite(message);
      return id;
    },
    [duration, limit],
  );

  /**
   * Dismiss from a button inside the toast: keep focus off <body> by moving it to the next toast's close button
   * (or the previous one), else back to where it was before it entered the stack.
   */
  const dismissFromToast = useCallback(
    (id: string, element: HTMLElement | null) => {
      if (element && element.contains(document.activeElement)) {
        const items = Array.from(viewportRef.current?.querySelectorAll<HTMLElement>('.ds-toast') ?? []);
        const index = items.indexOf(element);
        const neighbour = items[index + 1] ?? items[index - 1];
        const target = neighbour?.querySelector<HTMLElement>(FOCUSABLE_CLOSE) ?? null;
        if (target) target.focus();
        else if (returnFocus.current?.isConnected) returnFocus.current.focus();
      }
      dismiss(id);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(() => ({ toast, dismiss, dismissAll, toasts }), [toast, dismiss, dismissAll, toasts]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        ref={viewportRef}
        role="region"
        aria-label="Notifications"
        className={cx('ds-toast-viewport', `ds-toast-viewport--${position}`)}
        onFocus={(event) => {
          const from = event.relatedTarget as HTMLElement | null;
          if (from && !event.currentTarget.contains(from)) returnFocus.current = from;
        }}
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDismiss={dismissFromToast} />
        ))}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="ds-toast__live">
        {polite && <span key={polite.key}>{polite.content}</span>}
      </div>
      <div role="alert" aria-live="assertive" aria-atomic="true" className="ds-toast__live">
        {assertive && <span key={assertive.key}>{assertive.content}</span>}
      </div>
    </ToastContext.Provider>
  );
}

/** Access `toast()` / `dismiss()`. Must be used inside a `ToastProvider`. */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a <ToastProvider>.');
  return ctx;
}

function ToastItem({ toast, onDismiss }: { toast: ToastData; onDismiss: (id: string, element: HTMLElement | null) => void }) {
  const { id, title, description, variant, duration, action } = toast;
  const titleId = `${useId()}-title`;
  const rootRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const startedAt = useRef(0);
  const remaining = useRef(duration);
  const dismiss = useCallback(() => onDismiss(id, rootRef.current), [onDismiss, id]);
  // The icon grows with the content: title only → xs (20), plus a description → sm (24), plus an action → md (26).
  const iconSize = action ? 'md' : description ? 'sm' : 'xs';

  const pause = useCallback(() => {
    if (timer.current === undefined) return;
    window.clearTimeout(timer.current);
    timer.current = undefined;
    remaining.current -= Date.now() - startedAt.current;
  }, []);
  const resume = useCallback(() => {
    if (duration === 0 || timer.current !== undefined) return;
    startedAt.current = Date.now();
    timer.current = window.setTimeout(dismiss, Math.max(remaining.current, 0));
  }, [duration, dismiss]);

  useEffect(() => {
    remaining.current = duration;
    resume();
    return () => {
      window.clearTimeout(timer.current);
      timer.current = undefined;
    };
  }, [duration, resume]);

  return (
    // The text is announced through the provider's live regions; the card itself is a named group.
    <div
      ref={rootRef}
      role="group"
      aria-labelledby={titleId}
      data-toast-id={id}
      className={cx('ds-toast', `ds-toast--${variant}`, variant === 'neutral' ? 'ds-toast--plain' : `ds-toast--icon-${iconSize}`)}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) resume();
      }}
    >
      {variant !== 'neutral' && <StatusIcon variant={variant} size={iconSize} className="ds-toast__icon" />}
      <div className="ds-toast__content">
        <div id={titleId} className="ds-toast__title">{title}</div>
        {description && <div className="ds-toast__description">{description}</div>}
        {action && (
          <div className="ds-toast__actions">
            <button
              type="button"
              className="ds-toast__action"
              onClick={() => {
                action.onClick();
                dismiss();
              }}
            >
              {action.label}
            </button>
          </div>
        )}
      </div>
      <button type="button" aria-label="Dismiss" title="Dismiss" className="ds-toast__close" onClick={dismiss}>
        <Icon name="close" className="ds-toast__close-icon" />
      </button>
      {duration > 0 && Number.isFinite(duration) && (
        <span
          className="ds-toast__timer"
          style={{ '--toast-duration': `${duration}ms` } as CSSProperties}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
