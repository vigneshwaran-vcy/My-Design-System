import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { safeHref } from '../../utils/safeHref';
import { Icon, type IconName } from '../Icon';
import './Pill.css';

export type PillVariant =
  | 'neutral'
  | 'gray'
  | 'accent'
  | 'success'
  | 'warn'
  | 'danger'
  | 'purple'
  | 'pink'
  | 'sky'
  | 'dashed';

interface PillItemContextValue {
  index: number;
  active: boolean;
  hintId: string;
  onFocusItem: (index: number) => void;
  onRemoveItem: (index: number) => void;
}

const PillItemContext = createContext<PillItemContextValue | null>(null);

export interface PillProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'onClick'> {
  /** Visible text; also the accessible name. */
  label: ReactNode;
  /** Leading Solar icon name or icon node (decorative). */
  icon?: IconName | ReactNode;
  /** Leading avatar or round flag, e.g. `<Avatar size="xs" name="…" />`. Takes the place of `icon`. */
  avatar?: ReactNode;
  /** Leading status dot in the text colour (Online, Offline). Used when there is no `avatar` or `icon`. */
  dot?: boolean;
  /**
   * neutral: surface + grey edge (people, countries) · gray: archived / inactive · accent: submitted, info ·
   * success · warn: in progress, pending · danger: failed, invalid · purple, pink, sky: categories and labels ·
   * dashed: empty or not applicable. Every tone is a soft tint, a same-hue edge and text in that hue.
   */
  variant?: PillVariant;
  /**
   * Makes the pill clickable (a filter to edit, a view to open): the label becomes a button. With `href` it is
   * the link's click handler. Not available inside a PillContainer, where pills are selected values.
   */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Makes the pill a link (a tag that opens its list): the label becomes an anchor. Unsafe schemes are dropped. */
  href?: string;
  /** Extra props for the link (target, rel…). */
  linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'>;
  /** Makes the pill removable: shows a remove button and Backspace/Delete remove it. */
  onRemove?: () => void;
  /** Accessible name of the remove button. Defaults to "Remove <label>" for string labels. */
  removeLabel?: string;
  disabled?: boolean;
}

/**
 * A compact, fully rounded token for a status, tag or selected value (record, filter, recipient), optionally removable.
 * Standalone it is a plain element whose remove button takes focus; inside a PillContainer it becomes a grid
 * `row` with a label `gridcell` (the roving tab stop) and a `gridcell` holding the remove button. Rest props, `className` and the ref go to the root.
 */
export const Pill = forwardRef<HTMLSpanElement, PillProps>(function Pill(
  {
    label,
    icon,
    avatar,
    dot = false,
    variant = 'neutral',
    onClick,
    href,
    linkProps,
    onRemove,
    removeLabel,
    disabled = false,
    className,
    onKeyDown,
    onFocus,
    ...rest
  },
  ref,
) {
  const item = useContext(PillItemContext);
  const labelId = useId();
  const removable = Boolean(onRemove) && !disabled;
  // Clickable and linked pills are standalone: inside a PillContainer (a grid) a pill is a selected value.
  const interactive = !item && !disabled && (href !== undefined || onClick !== undefined);
  const removeName = removeLabel ?? (typeof label === 'string' ? `Remove ${label}` : 'Remove');

  const remove = () => {
    if (!removable) return;
    if (item) item.onRemoveItem(item.index);
    onRemove?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if ((event.key === 'Backspace' || event.key === 'Delete') && removable) {
      event.preventDefault();
      remove();
    }
  };

  const handleFocus = (event: FocusEvent<HTMLSpanElement>) => {
    onFocus?.(event);
    if (item) item.onFocusItem(item.index);
  };

  const media = avatar ? (
    <span className="ds-pill__avatar" aria-hidden="true">
      {avatar}
    </span>
  ) : icon ? (
    <span className="ds-pill__icon" aria-hidden="true">
      {typeof icon === 'string' ? <Icon name={icon as IconName} /> : icon}
    </span>
  ) : dot ? (
    <span className="ds-pill__dot" aria-hidden="true" />
  ) : null;

  return (
    <span
      ref={ref}
      className={cx(
        'ds-pill',
        `ds-pill--${variant}`,
        removable && 'ds-pill--removable',
        interactive && 'ds-pill--interactive',
        disabled && 'ds-pill--disabled',
        className,
      )}
      role={item ? 'row' : undefined}
      aria-labelledby={item ? labelId : undefined}
      aria-disabled={disabled || undefined}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      {...rest}
    >
      {media}
      {interactive && href !== undefined ? (
        <a {...linkProps} id={labelId} href={safeHref(href)} onClick={onClick} className={cx('ds-pill__label', 'ds-pill__action', linkProps?.className)}>
          {label}
        </a>
      ) : interactive ? (
        <button type="button" id={labelId} onClick={onClick} className="ds-pill__label ds-pill__action">
          {label}
        </button>
      ) : item ? (
        // Grid cell and roving tab stop of the container; Backspace/Delete on it remove the pill.
        <span
          id={labelId}
          role="gridcell"
          className="ds-pill__label ds-pill__cell"
          tabIndex={item.active ? 0 : -1}
          aria-describedby={removable ? item.hintId : undefined}
          data-pill-index={item.index}
        >
          {label}
        </span>
      ) : (
        <span id={labelId} className="ds-pill__label">
          {label}
        </span>
      )}
      {removable && item && (
        <span role="gridcell" className="ds-pill__remove-cell">
          <button
            type="button"
            className="ds-pill__remove"
            aria-label={removeName}
            title={removeName}
            // The label cell is the tab stop; Backspace/Delete remove the pill, the button serves pointers.
            tabIndex={-1}
            onClick={(event) => {
              event.stopPropagation();
              remove();
            }}
          >
            <Icon name="close" />
          </button>
        </span>
      )}
      {removable && !item && (
        <button
          type="button"
          className="ds-pill__remove"
          aria-label={removeName}
          title={removeName}
          onClick={(event) => {
            event.stopPropagation();
            remove();
          }}
        >
          <Icon name="close" />
        </button>
      )}
    </span>
  );
});

export interface PillContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the group, e.g. "Selected recipients". */
  label: string;
  /** bare: pills only · framed: pills on a tinted frame, like a multi-select's selection area. */
  variant?: 'bare' | 'framed';
  /** Read out with every removable pill. */
  removeHint?: string;
  children?: ReactNode;
}

/**
 * A grid of Pills (WAI-ARIA grid pattern: one row per pill) with a single Tab stop: Left/Right (and Up/Down) move between pills,
 * Home/End jump to the ends, Backspace/Delete remove the focused pill and focus moves to its neighbour.
 */
export const PillContainer = forwardRef<HTMLDivElement, PillContainerProps>(function PillContainer(
  {
    label,
    variant = 'bare',
    removeHint = 'Press Delete or Backspace to remove.',
    className,
    children,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const hintId = `${useId()}-hint`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pills = Children.toArray(children).filter(isValidElement);
  const count = pills.length;
  const [activeIndex, setActiveIndex] = useState(0);
  const pendingFocus = useRef<{ index: number; count: number } | null>(null);
  const active = Math.min(activeIndex, Math.max(count - 1, 0));

  const focusAt = (index: number) => {
    rootRef.current?.querySelector<HTMLElement>(`[data-pill-index="${index}"]`)?.focus();
  };

  // After a pill is removed, keep focus in the group: the next pill, else the previous one, else the group.
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    if (count >= pending.count) return;
    if (count === 0) {
      rootRef.current?.focus();
      return;
    }
    const next = Math.min(pending.index, count - 1);
    setActiveIndex(next);
    focusAt(next);
  });

  const move = (index: number) => {
    if (count === 0) return;
    const next = (index + count) % count;
    setActiveIndex(next);
    focusAt(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const rtl = rootRef.current ? getComputedStyle(rootRef.current).direction === 'rtl' : false;
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault();
        move(active + (rtl ? -1 : 1));
        break;
      case 'ArrowLeft':
        event.preventDefault();
        move(active + (rtl ? 1 : -1));
        break;
      case 'ArrowDown':
        event.preventDefault();
        move(active + 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        move(active - 1);
        break;
      case 'Home':
        event.preventDefault();
        move(0);
        break;
      case 'End':
        event.preventDefault();
        move(count - 1);
        break;
      default:
    }
  };

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      role="grid"
      aria-label={label}
      tabIndex={count === 0 ? -1 : undefined}
      className={cx('ds-pill-container', `ds-pill-container--${variant}`, className)}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {pills.map((pill, index) => (
        <PillItemContext.Provider
          key={pill.key ?? index}
          value={{
            index,
            active: index === active,
            hintId,
            onFocusItem: setActiveIndex,
            onRemoveItem: (i) => {
              pendingFocus.current = { index: i, count };
              setActiveIndex(i);
            },
          }}
        >
          {pill}
        </PillItemContext.Provider>
      ))}
      <span id={hintId} hidden>
        {removeHint}
      </span>
    </div>
  );
});
