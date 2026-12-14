import { forwardRef, Fragment, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../Icon';
import './Kbd.css';

export type KbdSize = 'sm' | 'md';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /**
   * Keys of a shortcut, e.g. `['cmd', 'K']`. Each becomes its own keycap; well-known names map
   * to their symbol (cmd → ⌘, shift → ⇧ …) with visually hidden text giving the full word.
   * When set, `children` is ignored.
   */
  keys?: string[];
  /** Placed between keycaps when `keys` is used. Hidden from assistive tech. */
  separator?: ReactNode;
  size?: KbdSize;
}

interface KeyGlyph {
  /** Text fallback, also what Menu shows. */
  symbol: string;
  /** Spoken name. */
  label?: string;
  /** Icon drawn in the keycap instead of the symbol, so every glyph shares one size and stroke weight. */
  icon?: IconName;
}

/** Common key names → displayed glyph and spoken label. Lookup is case-insensitive. */
export const KBD_SYMBOLS: Record<string, KeyGlyph> = {
  cmd: { symbol: '⌘', label: 'Command', icon: 'key-command' },
  command: { symbol: '⌘', label: 'Command', icon: 'key-command' },
  meta: { symbol: '⌘', label: 'Command', icon: 'key-command' },
  shift: { symbol: '⇧', label: 'Shift', icon: 'key-shift' },
  alt: { symbol: '⌥', label: 'Option', icon: 'key-option' },
  option: { symbol: '⌥', label: 'Option', icon: 'key-option' },
  ctrl: { symbol: '⌃', label: 'Control', icon: 'key-control' },
  control: { symbol: '⌃', label: 'Control', icon: 'key-control' },
  enter: { symbol: '↵', label: 'Enter', icon: 'key-return' },
  return: { symbol: '↵', label: 'Enter', icon: 'key-return' },
  tab: { symbol: '⇥', label: 'Tab', icon: 'key-tab' },
  esc: { symbol: 'Esc', label: 'Escape' },
  escape: { symbol: 'Esc', label: 'Escape' },
  backspace: { symbol: '⌫', label: 'Backspace', icon: 'key-backspace' },
  delete: { symbol: 'Del', label: 'Delete' },
  space: { symbol: '␣', label: 'Space', icon: 'key-space' },
  up: { symbol: '↑', label: 'Arrow up', icon: 'key-arrow-up' },
  down: { symbol: '↓', label: 'Arrow down', icon: 'key-arrow-down' },
  left: { symbol: '←', label: 'Arrow left', icon: 'key-arrow-left' },
  right: { symbol: '→', label: 'Arrow right', icon: 'key-arrow-right' },
};

export function resolveKey(key: string): KeyGlyph {
  const mapped = KBD_SYMBOLS[key.toLowerCase()];
  return mapped ?? { symbol: key };
}

// Symbol characters typed directly (e.g. "⌘K") are swapped for the same icons, so mixed text stays even.
const SYMBOL_KEYS: Record<string, string> = {
  '⌘': 'cmd',
  '⇧': 'shift',
  '⌥': 'alt',
  '⌃': 'ctrl',
  '↵': 'enter',
  '⇥': 'tab',
  '⌫': 'backspace',
  '␣': 'space',
  '↑': 'up',
  '↓': 'down',
  '←': 'left',
  '→': 'right',
};

const glyph = (icon: IconName, key = icon) => <Icon key={key} name={icon} className="ds-kbd__icon" />;

/** Visually hidden spoken name; the icon/symbol beside it is aria-hidden. */
const spokenLabel = (text: string, key?: string) => (
  <span key={key} className="ds-kbd__label">
    {text}
  </span>
);

/**
 * Keycap content for one key: its icon when it has one, otherwise its text. A key with a spoken name
 * (⌘ → "Command", Esc → "Escape") renders that name as visually hidden text, since `aria-label` is not
 * allowed on `<kbd>` and the icon is aria-hidden.
 */
function KeyContent({ keyName }: { keyName: string }) {
  const { symbol, icon, label } = resolveKey(keyName);
  if (icon) {
    return (
      <>
        {glyph(icon)}
        {spokenLabel(label ?? symbol)}
      </>
    );
  }
  if (label && label !== symbol) {
    return (
      <>
        <span aria-hidden="true">{symbol}</span>
        {spokenLabel(label)}
      </>
    );
  }
  return <>{symbol}</>;
}

/**
 * Swaps symbol characters in a plain string for icons, each followed by its visually hidden spoken name
 * (padded with spaces so "⌘K" reads "Command K").
 */
function withGlyphs(text: string): ReactNode[] {
  const content: ReactNode[] = [];
  let run = '';
  const flush = () => {
    if (run) content.push(run);
    run = '';
  };
  [...text].forEach((char, i) => {
    const name = SYMBOL_KEYS[char];
    const known = name ? resolveKey(name) : undefined;
    if (known?.icon) {
      flush();
      content.push(glyph(known.icon, `${known.icon}-${i}` as IconName));
      content.push(spokenLabel(` ${known.label ?? char} `, `label-${i}`));
    } else {
      run += char;
    }
  });
  flush();
  return content;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd(
  { keys, separator = null, size = 'md', className, children, ...rest },
  ref,
) {
  const capClass = cx('ds-kbd', `ds-kbd--${size}`);

  if (keys && keys.length > 0) {
    return (
      <span ref={ref} className={cx('ds-kbd-group', `ds-kbd-group--${size}`, className)} {...rest}>
        {keys.map((key, i) => {
          return (
            <Fragment key={`${key}-${i}`}>
              {i > 0 && separator !== null && separator !== undefined && (
                <span className="ds-kbd-group__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
              <kbd className={capClass}>
                <KeyContent keyName={key} />
              </kbd>
            </Fragment>
          );
        })}
      </span>
    );
  }

  return (
    <kbd ref={ref} className={cx(capClass, className)} {...rest}>
      {typeof children === 'string' ? withGlyphs(children) : children}
    </kbd>
  );
});
