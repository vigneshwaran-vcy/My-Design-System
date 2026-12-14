import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { tokens } from '@my-ds/tokens';
import { cx } from '../../utils/cx';
import './Tooltip.css';

/** Grace period before a hover-opened tip hides, so the pointer can travel from the trigger onto the bubble. */
const HIDE_DELAY = Number.parseFloat(tokens.motion.duration.base) || 0;

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

type ChildProps = {
  'aria-describedby'?: string;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
};

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'content' | 'children' | 'title'> {
  /** Short, plain-text help. Tooltips are supplementary: never put essential actions in them. */
  content: ReactNode;
  /** Side of the child the tooltip appears on. */
  placement?: TooltipPlacement;
  /** Hover delay in milliseconds before the tooltip shows. Keyboard focus shows it immediately. */
  delay?: number;
  /** Small pointer towards the trigger. */
  arrow?: boolean;
  /** Bold first line. With `title` or `media` the tooltip becomes a wider "rich" tip. */
  title?: ReactNode;
  /** Picture above the text (an <img alt=""> or a preview), for feature tips and how-tos. */
  media?: ReactNode;
  /**
   * A single focusable element. It is cloned to receive `aria-describedby` and the hover/focus handlers.
   * A disabled button fires no mouse or focus events, so wrap it in a `<span tabIndex={0}>` first.
   */
  children: ReactElement<ChildProps>;
  /**
   * Link the tip to the child with `aria-describedby` (default). Turn off for label-only tips that just repeat
   * the child's accessible name (e.g. an icon rail), so screen readers don't read the name twice.
   */
  describe?: boolean;
}

/** Text hint shown on hover and keyboard focus. Rest props, `className` and the ref go to the tooltip bubble. */
export const Tooltip = forwardRef<HTMLDivElement, TooltipProps>(function Tooltip(
  { content, placement = 'top', delay = 300, arrow = true, title, media, describe = true, children, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const tooltipId = id ?? `ds-tooltip-${autoId}`;
  const [open, setOpen] = useState(false);
  const rich = Boolean(title || media);
  const timer = useRef<number>();
  const hovered = useRef(false);
  const focused = useRef(false);

  const clearTimer = () => {
    window.clearTimeout(timer.current);
    timer.current = undefined;
  };
  const show = (after: number) => {
    clearTimer();
    if (after <= 0) setOpen(true);
    else timer.current = window.setTimeout(() => setOpen(true), after);
  };
  const hide = () => {
    clearTimer();
    setOpen(false);
  };

  useEffect(() => clearTimer, []);

  // 1.4.13 Dismissible: Escape hides an open tip wherever focus is, without moving focus or the pointer.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const childProps = children.props;
  const describedBy = [childProps['aria-describedby'], describe ? tooltipId : undefined].filter(Boolean).join(' ') || undefined;

  // Hover lives on the wrapper, which contains both the trigger and the bubble (1.4.13 Hoverable).
  const handleMouseEnter = () => {
    hovered.current = true;
    if (open) clearTimer();
    else show(delay);
  };
  const handleMouseLeave = () => {
    hovered.current = false;
    if (focused.current) return;
    clearTimer();
    if (open) timer.current = window.setTimeout(() => setOpen(false), HIDE_DELAY);
  };

  const child = cloneElement(children, {
    'aria-describedby': describedBy,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(event);
      focused.current = true;
      show(0);
    },
    onBlur: (event: FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      focused.current = false;
      if (!hovered.current) hide();
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      childProps.onKeyDown?.(event);
      if (event.key === 'Escape' && open) {
        event.preventDefault();
        hide();
      }
    },
  });

  return (
    <span className={cx('ds-tooltip', `ds-tooltip--${placement}`)} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      {child}
      <div
        ref={ref}
        id={tooltipId}
        role="tooltip"
        hidden={!open}
        className={cx('ds-tooltip__bubble', rich && 'ds-tooltip__bubble--rich', arrow && 'ds-tooltip__bubble--arrow', className)}
        {...rest}
      >
        {media && <div className="ds-tooltip__media">{media}</div>}
        {rich ? (
          <div className="ds-tooltip__text">
            {title && <p className="ds-tooltip__title">{title}</p>}
            <div className="ds-tooltip__body">{content}</div>
          </div>
        ) : (
          content
        )}
      </div>
    </span>
  );
});
