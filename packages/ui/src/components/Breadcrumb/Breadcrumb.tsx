import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { Icon } from '../Icon';
import './Breadcrumb.css';
import { safeHref } from '../../utils/safeHref';

export interface BreadcrumbItem {
  label: ReactNode;
  /** Renders the item as a link. Omit for a non-link crumb (e.g. a section without a page). */
  href?: string;
  icon?: ReactNode;
  /** Marks the current page. Defaults to the last item. */
  current?: boolean;
  /**
   * Click handler for client-side routing. With `href` it runs on the link; without one the crumb renders
   * as a `<button>`. Never called on the current page.
   */
  onClick?: MouseEventHandler<HTMLAnchorElement | HTMLButtonElement>;
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[];
  /** Visual separator between crumbs (aria-hidden). Defaults to a chevron. */
  separator?: ReactNode;
  /**
   * Maximum visible slots (minimum 2). When exceeded, the middle crumbs collapse behind an
   * ellipsis button that reveals them; the first and the last items always stay visible.
   */
  maxItems?: number;
}

type Slot = { kind: 'item'; item: BreadcrumbItem; index: number } | { kind: 'ellipsis'; hidden: number };

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, separator, maxItems, className, 'aria-label': ariaLabel = 'Breadcrumb', ...rest },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  /** Revealed index range waiting for focus after the ellipsis is expanded. */
  const revealRef = useRef<{ from: number; to: number } | null>(null);
  /** Plain crumb made programmatically focusable (tabIndex -1) when no revealed crumb is focusable. */
  const [focusFallback, setFocusFallback] = useState<number | null>(null);

  // Reset collapse when the trail changes.
  useEffect(() => {
    setExpanded(false);
    setFocusFallback(null);
  }, [items.length, maxItems]);

  const lastIndex = items.length - 1;
  // The last crumb is the current page unless an item says otherwise.
  const hasExplicitCurrent = items.some((item) => item.current);
  const isCurrent = (item: BreadcrumbItem, index: number) => item.current ?? (!hasExplicitCurrent && index === lastIndex);
  const isInteractive = (item: BreadcrumbItem, index: number) =>
    !isCurrent(item, index) && (item.href !== undefined || item.onClick !== undefined);

  // After expanding, move focus to the first revealed crumb that can take focus (or the first revealed
  // crumb, made focusable with tabIndex -1) so keyboard users don't lose their place.
  useEffect(() => {
    const range = revealRef.current;
    if (!expanded || !range) return;
    let target: HTMLElement | null | undefined;
    for (let i = range.from; i <= range.to && !target; i++) {
      target = listRef.current?.querySelector<HTMLElement>(`[data-index="${i}"] :is(a, button)`);
    }
    target ??= listRef.current?.querySelector<HTMLElement>(`[data-index="${range.from}"] [tabindex="-1"]`);
    target?.focus();
    revealRef.current = null;
  }, [expanded, focusFallback]);
  const shouldCollapse = maxItems !== undefined && !expanded && items.length > Math.max(2, maxItems);
  const slots: Slot[] = [];
  if (shouldCollapse) {
    const after = Math.max(1, Math.max(2, maxItems) - 2);
    const firstTail = items.length - after;
    slots.push({ kind: 'item', item: items[0], index: 0 });
    slots.push({ kind: 'ellipsis', hidden: firstTail - 1 });
    for (let i = firstTail; i < items.length; i++) slots.push({ kind: 'item', item: items[i], index: i });
  } else {
    items.forEach((item, index) => slots.push({ kind: 'item', item, index }));
  }

  const sep = <span className="ds-breadcrumb__separator" aria-hidden="true">{separator ?? <Icon name="alt-arrow-right" />}</span>;

  return (
    <nav ref={ref} aria-label={ariaLabel} className={cx('ds-breadcrumb', className)} {...rest}>
      <ol ref={listRef} className="ds-breadcrumb__list">
        {slots.map((slot, slotIndex) => {
          const isLast = slotIndex === slots.length - 1;
          if (slot.kind === 'ellipsis') {
            return (
              <li key="ellipsis" className="ds-breadcrumb__item">
                <button
                  type="button"
                  className="ds-breadcrumb__ellipsis"
                  aria-label={`Show ${slot.hidden} more ${slot.hidden === 1 ? 'item' : 'items'}`}
                  onClick={() => {
                    const from = 1;
                    const to = slot.hidden;
                    revealRef.current = { from, to };
                    let anyFocusable = false;
                    for (let i = from; i <= to; i++) if (isInteractive(items[i], i)) anyFocusable = true;
                    setFocusFallback(anyFocusable ? null : from);
                    setExpanded(true);
                  }}
                >
                  <Icon name="menu-dots" />
                </button>
                {sep}
              </li>
            );
          }
          const { item, index } = slot;
          const current = isCurrent(item, index);
          const content = (
            <>
              {item.icon && <span className="ds-breadcrumb__icon" aria-hidden="true">{item.icon}</span>}
              <span className="ds-breadcrumb__label">{item.label}</span>
            </>
          );
          return (
            <li key={index} className="ds-breadcrumb__item" data-index={index}>
              {item.href && !current ? (
                <a href={safeHref(item.href)} className="ds-breadcrumb__link" onClick={item.onClick}>
                  {content}
                </a>
              ) : item.onClick && !current ? (
                <button type="button" className="ds-breadcrumb__link ds-breadcrumb__link--button" onClick={item.onClick}>
                  {content}
                </button>
              ) : (
                <span
                  className={cx('ds-breadcrumb__link', current && 'ds-breadcrumb__link--current')}
                  aria-current={current ? 'page' : undefined}
                  tabIndex={focusFallback === index ? -1 : undefined}
                >
                  {content}
                </span>
              )}
              {!isLast && sep}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
