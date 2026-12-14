import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { useControllableState } from '../../utils/useControllableState';
import { Icon } from '../Icon';
import { resolveKey } from '../Kbd';
import './Menu.css';

export type MenuPlacement = 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';

export interface MenuActionItem {
  type?: 'item';
  id: string;
  label: ReactNode;
  /** Plain-text label used for typeahead when `label` is not a string. */
  textValue?: string;
  icon?: ReactNode;
  /**
   * Keyboard shortcut shown as subtle text at the row end (no keycaps), e.g. "⌘K", "⌘⇧D", "Ctrl+S" or ['⌘', 'K'].
   * Display only; wire the shortcut yourself.
   */
  shortcut?: string | string[];
  /** Child items: the item opens a submenu beside the menu instead of selecting (one level deep). */
  items?: MenuItem[];
  danger?: boolean;
  disabled?: boolean;
  /**
   * Makes the item a checkbox (`role="menuitemcheckbox"`) with a check mark when `true`. Selecting it calls
   * `onSelect` and keeps the menu open, so several can be toggled in a row; flip `checked` yourself.
   */
  checked?: boolean;
  onSelect?: () => void;
}
export interface MenuSeparatorItem {
  type: 'separator';
  id: string;
}
export interface MenuLabelItem {
  type: 'label';
  id: string;
  label: ReactNode;
}
export type MenuItem = MenuActionItem | MenuSeparatorItem | MenuLabelItem;

type TriggerProps = {
  id?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
};

export interface MenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** The menu button. Cloned to receive `aria-haspopup="menu"`, `aria-expanded`, `aria-controls` and the open handlers. */
  trigger: ReactElement<TriggerProps>;
  items: MenuItem[];
  placement?: MenuPlacement;
  /**
   * `fixed` positions the panel against the viewport instead of the trigger's box, so a scrolling or
   * `overflow: hidden` ancestor (a table, a card) cannot clip it. Default `absolute`.
   */
  strategy?: 'absolute' | 'fixed';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fires with the item id on selection, after the item's own `onSelect`. */
  onSelect?: (id: string) => void;
}

const isAction = (item: MenuItem): item is MenuActionItem => !item.type || item.type === 'item';
const hasSubmenu = (item: MenuItem | undefined): item is MenuActionItem & { items: MenuItem[] } =>
  !!item && isAction(item) && !!item.items && item.items.length > 0;
const isCheckable = (item: MenuActionItem) => typeof item.checked === 'boolean' && !hasSubmenu(item);
const enabledIn = (list: MenuItem[]) => list.flatMap((item, i) => (isAction(item) && !item.disabled ? [i] : []));

/** "⌘⇧D" → [⌘, ⇧, D], "Ctrl+S" → [Ctrl, S]; arrays pass through. */
const MODIFIERS = '⌘⇧⌥⌃';
function shortcutKeys(shortcut: string | string[]): string[] {
  if (Array.isArray(shortcut)) return shortcut;
  if (shortcut.includes('+')) return shortcut.split('+').map((k) => k.trim()).filter(Boolean);
  const keys: string[] = [];
  let rest = shortcut;
  while (rest.length > 1 && MODIFIERS.includes(rest[0])) {
    keys.push(rest[0]);
    rest = rest.slice(1);
  }
  return [...keys, rest];
}
/** Shortcut keys → `aria-keyshortcuts` value, e.g. ["⌘", "⇧", "D"] → "Meta+Shift+D". */
const ARIA_KEY: Record<string, string> = {
  '⌘': 'Meta',
  cmd: 'Meta',
  command: 'Meta',
  meta: 'Meta',
  '⇧': 'Shift',
  shift: 'Shift',
  '⌥': 'Alt',
  alt: 'Alt',
  option: 'Alt',
  opt: 'Alt',
  '⌃': 'Control',
  ctrl: 'Control',
  control: 'Control',
  '↵': 'Enter',
  enter: 'Enter',
  return: 'Enter',
  '⇥': 'Tab',
  tab: 'Tab',
  esc: 'Escape',
  escape: 'Escape',
  '⌫': 'Backspace',
  backspace: 'Backspace',
  del: 'Delete',
  delete: 'Delete',
  '␣': 'Space',
  space: 'Space',
  '↑': 'ArrowUp',
  up: 'ArrowUp',
  '↓': 'ArrowDown',
  down: 'ArrowDown',
  '←': 'ArrowLeft',
  left: 'ArrowLeft',
  '→': 'ArrowRight',
  right: 'ArrowRight',
};
const ariaKeyShortcuts = (shortcut: string | string[]) =>
  shortcutKeys(shortcut)
    .map((key) => ARIA_KEY[key.toLowerCase()] ?? (key.length === 1 ? key.toUpperCase() : key))
    .join('+');

const textOf = (item: MenuActionItem) => item.textValue ?? (typeof item.label === 'string' ? item.label : item.id);

/**
 * Action menu following the WAI-ARIA menu button pattern (roving tabindex, arrows/Home/End/typeahead).
 * Rest props, `className` and the ref go to the `role="menu"` element.
 */
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(
  {
    trigger,
    items,
    placement = 'bottom-start',
    strategy = 'absolute',
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    onSelect,
    id,
    className,
    style,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const menuId = id ?? `ds-menu-${autoId}`;
  const triggerId = trigger.props.id ?? `${menuId}-trigger`;
  const subId = `${menuId}-sub`;

  const [open, setOpen] = useControllableState(openProp, defaultOpen, onOpenChange);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const wasOpen = useRef(false);
  const restoreFocus = useRef(true);
  const typeahead = useRef({ query: '', timer: 0 });
  // Open submenu: the parent's index and the focused child (-1 = opened by hover, focus stays on the parent).
  const [sub, setSub] = useState<{ index: number; active: number } | null>(null);
  const subRef = useRef<HTMLDivElement | null>(null);
  const [subPos, setSubPos] = useState<CSSProperties>({});
  const [listPos, setListPos] = useState<CSSProperties | undefined>();
  const fixed = strategy === 'fixed';
  const subItems: MenuItem[] = sub && hasSubmenu(items[sub.index]) ? (items[sub.index] as MenuActionItem).items! : [];
  const subEnabled = enabledIn(subItems);

  const enabled = items.flatMap((item, i) => (isAction(item) && !item.disabled ? [i] : []));
  const first = enabled[0] ?? -1;
  const last = enabled[enabled.length - 1] ?? -1;
  const step = (from: number, delta: 1 | -1) => {
    if (enabled.length === 0) return -1;
    const pos = enabled.indexOf(from);
    if (pos === -1) return delta === 1 ? first : last;
    return enabled[(pos + delta + enabled.length) % enabled.length];
  };

  const openMenu = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };
  const closeMenu = (reason: 'escape' | 'outside' | 'select' | 'toggle' | 'tab') => {
    restoreFocus.current = reason !== 'outside' && reason !== 'tab';
    setSub(null);
    setOpen(false);
  };

  const openSub = (index: number, focusFirst: boolean) => {
    const parent = items[index];
    if (!hasSubmenu(parent) || parent.disabled) return;
    setActiveIndex(index);
    setSub({ index, active: focusFirst ? (enabledIn(parent.items)[0] ?? -1) : -1 });
  };

  const fire = (item: MenuActionItem) => {
    item.onSelect?.();
    onSelect?.(item.id);
    if (!isCheckable(item)) closeMenu('select');
  };

  const select = (index: number) => {
    const item = items[index];
    if (!item || !isAction(item) || item.disabled) return;
    if (hasSubmenu(item)) {
      openSub(index, true);
      return;
    }
    fire(item);
  };

  const selectSub = (index: number) => {
    const item = subItems[index];
    if (!item || !isAction(item) || item.disabled) return;
    fire(item);
  };

  // Place the submenu beside its parent row, on the side the menu opens towards.
  useLayoutEffect(() => {
    if (!open || !sub) return;
    const root = rootRef.current;
    const list = menuRef.current;
    const parent = list?.querySelector<HTMLElement>(`[data-index="${sub.index}"]`);
    if (!root || !list || !parent) return;
    const rootBox = root.getBoundingClientRect();
    const listBox = list.getBoundingClientRect();
    const rowBox = parent.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(list).paddingTop) + parseFloat(getComputedStyle(list).borderTopWidth);
    const gap = parseFloat(getComputedStyle(root).getPropertyValue('--menu-sub-gap')) || 0;
    if (fixed) {
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      // Keep the fixed submenu inside the viewport: never below its bottom edge, and scroll if taller (1.4.10).
      const subHeight = list.parentElement?.querySelector<HTMLElement>('.ds-menu__list--sub')?.scrollHeight ?? 0;
      const top = Math.max(gap, Math.min(rowBox.top - pad, viewportHeight - subHeight - gap));
      const maxHeight = Math.max(0, viewportHeight - top - gap);
      setSubPos(
        placement.endsWith('end')
          ? { top, bottom: 'auto', left: 'auto', right: viewportWidth - listBox.left + gap, '--menu-space': `${maxHeight}px` } as CSSProperties
          : { top, bottom: 'auto', right: 'auto', left: listBox.right + gap, '--menu-space': `${maxHeight}px` } as CSSProperties,
      );
      return;
    }
    const top = rowBox.top - rootBox.top - pad;
    setSubPos(
      placement.endsWith('end')
        ? { top, bottom: 'auto', left: 'auto', right: rootBox.right - listBox.left + gap }
        : { top, bottom: 'auto', right: 'auto', left: listBox.right - rootBox.left + gap },
    );
  }, [open, sub, placement, fixed, listPos]);

  // Fixed strategy: place the panel in viewport coordinates next to the trigger, and follow it on scroll/resize.
  useLayoutEffect(() => {
    if (!open || !fixed) return undefined;
    const place = () => {
      const root = rootRef.current;
      if (!root) return;
      const box = root.getBoundingClientRect();
      const offset = parseFloat(getComputedStyle(root).getPropertyValue('--menu-offset')) || 0;
      const viewportWidth = document.documentElement.clientWidth;
      const viewportHeight = document.documentElement.clientHeight;
      // Open on the preferred side, flip when the panel doesn't fit there and the other side has more room, and
      // cap the height to the space left so the whole menu stays reachable on screen (1.4.10, 2.4.11).
      const spaceBelow = viewportHeight - box.bottom - offset * 2;
      const spaceAbove = box.top - offset * 2;
      const height = menuRef.current?.scrollHeight ?? 0;
      const preferTop = placement.startsWith('top');
      const openTop = preferTop
        ? !(height > spaceAbove && spaceBelow > spaceAbove)
        : height > spaceBelow && spaceAbove > spaceBelow;
      const vertical = openTop
        ? { top: 'auto', bottom: viewportHeight - box.top + offset, '--menu-space': `${Math.max(0, spaceAbove)}px` }
        : { top: box.bottom + offset, bottom: 'auto', '--menu-space': `${Math.max(0, spaceBelow)}px` };
      const horizontal = placement.endsWith('end')
        ? { left: 'auto', right: viewportWidth - box.right }
        : { left: box.left, right: 'auto' };
      setListPos({ ...vertical, ...horizontal } as CSSProperties);
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, fixed, placement]);

  // Outside pointer down closes.
  useEffect(() => {
    if (!open) return;
    const handle = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu('outside');
    };
    document.addEventListener('pointerdown', handle);
    return () => document.removeEventListener('pointerdown', handle);
  }, [open]);

  // Roving focus: the active item owns DOM focus while open; the trigger gets it back on close.
  useEffect(() => {
    if (open) {
      restoreFocus.current = true;
      if (activeIndex === -1 && first !== -1) {
        // Opened from outside (controlled `open`): start on the first item.
        setActiveIndex(first);
        return;
      }
      if (sub && sub.active >= 0) {
        subRef.current?.querySelector<HTMLElement>(`[data-sub-index="${sub.active}"]`)?.focus();
        return;
      }
      const el = menuRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
      (el ?? menuRef.current)?.focus();
    } else {
      if (wasOpen.current && restoreFocus.current) document.getElementById(triggerId)?.focus();
      if (activeIndex !== -1) setActiveIndex(-1);
    }
    wasOpen.current = open;
  }, [open, activeIndex, triggerId, first, sub]);

  useEffect(() => () => window.clearTimeout(typeahead.current.timer), []);

  const runTypeahead = (char: string) => {
    const state = typeahead.current;
    window.clearTimeout(state.timer);
    state.query += char.toLowerCase();
    state.timer = window.setTimeout(() => (state.query = ''), 500);
    // Repeating the same letter cycles through items starting with it ("d", "d" → Duplicate, Delete).
    const repeated = [...state.query].every((c) => c === state.query[0]);
    const query = repeated ? state.query[0] : state.query;
    const ordered = [...items.keys()].map((i) => (i + activeIndex + 1) % items.length);
    const match = ordered.find((i) => {
      const item = items[i];
      return isAction(item) && !item.disabled && textOf(item).toLowerCase().startsWith(query);
    });
    if (match !== undefined) setActiveIndex(match);
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSub(null);
        setActiveIndex((i) => step(i, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSub(null);
        setActiveIndex((i) => step(i, -1));
        break;
      case 'ArrowRight':
        if (hasSubmenu(items[activeIndex])) {
          event.preventDefault();
          openSub(activeIndex, true);
        }
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(first);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(last);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        select(activeIndex);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        closeMenu('escape');
        break;
      case 'Tab':
        closeMenu('tab');
        break;
      default:
        if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          runTypeahead(event.key);
        }
    }
  };

  const stepSub = (from: number, delta: 1 | -1) => {
    if (subEnabled.length === 0) return -1;
    const pos = subEnabled.indexOf(from);
    if (pos === -1) return delta === 1 ? subEnabled[0] : subEnabled[subEnabled.length - 1];
    return subEnabled[(pos + delta + subEnabled.length) % subEnabled.length];
  };
  const backToParent = () => {
    setSub(null);
    menuRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)?.focus();
  };
  const handleSubKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!sub) return;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSub({ ...sub, active: stepSub(sub.active, 1) });
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSub({ ...sub, active: stepSub(sub.active, -1) });
        break;
      case 'Home':
        event.preventDefault();
        setSub({ ...sub, active: subEnabled[0] ?? -1 });
        break;
      case 'End':
        event.preventDefault();
        setSub({ ...sub, active: subEnabled[subEnabled.length - 1] ?? -1 });
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        selectSub(sub.active);
        break;
      case 'ArrowLeft':
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        backToParent();
        break;
      case 'Tab':
        closeMenu('tab');
        break;
      default:
    }
  };

  /**
   * A label opens a section: it and the items up to the next separator or label sit in a `role="group"` named
   * by the label (a menu may only own items, groups and separators).
   */
  const renderItems = (list: MenuItem[], level: 'main' | 'sub') => {
    const out: ReactNode[] = [];
    let group: { id: string; label: ReactNode; items: ReactNode[] } | null = null;
    const flush = () => {
      if (!group) return;
      const labelId = `${menuId}-${level}-group-${group.id}`;
      out.push(
        <div key={group.id} role="group" aria-labelledby={labelId} className="ds-menu__group">
          <div id={labelId} className="ds-menu__label">
            {group.label}
          </div>
          {group.items}
        </div>,
      );
      group = null;
    };
    list.forEach((item, index) => {
      if (item.type === 'separator') {
        flush();
        out.push(<div key={item.id} role="separator" className="ds-menu__separator" />);
      } else if (item.type === 'label') {
        flush();
        group = { id: item.id, label: item.label, items: [] };
      } else {
        const node = renderItem(item, index, level);
        if (group) group.items.push(node);
        else out.push(node);
      }
    });
    flush();
    return out;
  };

  const renderItem = (item: MenuActionItem, index: number, level: 'main' | 'sub') => {
    const isParent = level === 'main' && hasSubmenu(item);
    const active = level === 'main' ? index === activeIndex : index === sub?.active;
    const expanded = isParent && sub?.index === index;
    const checkable = !isParent && isCheckable(item);
    return (
      <div
        key={item.id}
        role={checkable ? 'menuitemcheckbox' : 'menuitem'}
        aria-checked={checkable ? Boolean(item.checked) : undefined}
        {...(level === 'main' ? { 'data-index': index } : { 'data-sub-index': index })}
        tabIndex={active ? 0 : -1}
        aria-disabled={item.disabled || undefined}
        aria-haspopup={isParent ? 'menu' : undefined}
        aria-expanded={isParent ? expanded : undefined}
        aria-controls={expanded ? subId : undefined}
        aria-keyshortcuts={item.shortcut && !isParent ? ariaKeyShortcuts(item.shortcut) : undefined}
        className={cx(
          'ds-menu__item',
          (active || expanded) && 'ds-menu__item--active',
          item.danger && 'ds-menu__item--danger',
        )}
        onPointerMove={() => {
          if (item.disabled) return;
          if (level === 'sub') {
            if (sub && sub.active !== index) setSub({ ...sub, active: index });
            return;
          }
          if (!active) setActiveIndex(index);
          if (isParent) {
            if (sub?.index !== index) openSub(index, false);
          } else if (sub) setSub(null);
        }}
        onClick={() => (level === 'main' ? select(index) : selectSub(index))}
      >
        {checkable && (
          <span className="ds-menu__check" aria-hidden="true">
            {item.checked && <Icon name="check" />}
          </span>
        )}
        {item.icon && (
          <span className="ds-menu__icon" aria-hidden="true">
            {item.icon}
          </span>
        )}
        <span className="ds-menu__item-label">{item.label}</span>
        {item.shortcut && !isParent && (
          <span className="ds-menu__shortcut" aria-hidden="true">
            {shortcutKeys(item.shortcut).map((key) => resolveKey(key).symbol).join('')}
          </span>
        )}
        {isParent && <Icon name="alt-arrow-right" className="ds-menu__chevron" />}
      </div>
    );
  };

  const parentItem = sub ? items[sub.index] : undefined;

  const triggerEl = cloneElement(trigger, {
    id: triggerId,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': menuId,
    onClick: (event: MouseEvent<HTMLElement>) => {
      trigger.props.onClick?.(event);
      if (event.defaultPrevented) return;
      if (open) closeMenu('toggle');
      else openMenu(first);
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      trigger.props.onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu(first);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openMenu(last);
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        closeMenu('escape');
      }
    },
  } as Partial<TriggerProps> & Record<string, unknown>);

  return (
    <div ref={rootRef} className={cx('ds-menu', `ds-menu--${placement}`)}>
      {triggerEl}
      <div
        ref={(node) => {
          menuRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        id={menuId}
        role="menu"
        aria-labelledby={rest['aria-label'] ? undefined : triggerId}
        tabIndex={-1}
        hidden={!open}
        className={cx('ds-menu__list', fixed && 'ds-menu__list--fixed', className)}
        style={fixed ? { ...style, ...listPos } : style}
        onKeyDown={handleMenuKeyDown}
        {...rest}
      >
        {renderItems(items, 'main')}
      </div>
      {open && sub && parentItem && isAction(parentItem) && (
        <div
          ref={subRef}
          id={subId}
          role="menu"
          aria-label={textOf(parentItem)}
          tabIndex={-1}
          className={cx('ds-menu__list', 'ds-menu__list--sub', fixed && 'ds-menu__list--fixed')}
          style={subPos}
          onKeyDown={handleSubKeyDown}
        >
          {renderItems(subItems, 'sub')}
        </div>
      )}
    </div>
  );
});
