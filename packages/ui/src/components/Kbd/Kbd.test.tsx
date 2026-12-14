import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Kbd, resolveKey } from './Kbd';

describe('resolveKey', () => {
  it('maps common names case-insensitively and passes others through', () => {
    expect(resolveKey('cmd')).toEqual({ symbol: '⌘', label: 'Command', icon: 'key-command' });
    expect(resolveKey('SHIFT')).toEqual({ symbol: '⇧', label: 'Shift', icon: 'key-shift' });
    expect(resolveKey('Enter')).toEqual({ symbol: '↵', label: 'Enter', icon: 'key-return' });
    expect(resolveKey('Esc')).toEqual({ symbol: 'Esc', label: 'Escape' });
    expect(resolveKey('K')).toEqual({ symbol: 'K' });
  });
});

describe('Kbd', () => {
  it('renders a single <kbd> keycap from children', () => {
    render(<Kbd>Esc</Kbd>);
    const kbd = screen.getByText('Esc');
    expect(kbd.tagName).toBe('KBD');
    expect(kbd).toHaveClass('ds-kbd', 'ds-kbd--md');
    expect(kbd).not.toHaveAttribute('aria-label');
  });

  it('renders one keycap per key with symbols and full-word labels', () => {
    const { container } = render(<Kbd keys={['cmd', 'shift', 'K']} />);
    const caps = container.querySelectorAll('kbd');
    expect(caps).toHaveLength(3);
    expect(caps[0].querySelector('.ds-kbd__icon')).toHaveAttribute('data-icon', 'key-command');
    expect(caps[0]).toHaveTextContent('Command');
    expect(caps[1].querySelector('.ds-kbd__icon')).toHaveAttribute('data-icon', 'key-shift');
    expect(caps[1]).toHaveTextContent('Shift');
    expect(caps[2]).toHaveTextContent('K');
    caps.forEach((cap) => expect(cap).not.toHaveAttribute('aria-label'));
    expect(container.firstElementChild).toHaveClass('ds-kbd-group', 'ds-kbd-group--md');
  });

  it('draws modifier keys as icons and letters as text, so one keycap row stays even', () => {
    const { container } = render(<Kbd keys={['cmd', 'alt', 'ctrl', 'enter', 'tab', 'space', 'up', 'backspace', 'esc', 'delete', 'K']} />);
    const icons = [...container.querySelectorAll('.ds-kbd__icon')].map((el) => el.getAttribute('data-icon'));
    expect(icons).toEqual([
      'key-command', 'key-option', 'key-control', 'key-return', 'key-tab', 'key-space', 'key-arrow-up', 'key-backspace',
    ]);
    const caps = container.querySelectorAll('kbd');
    expect(caps[8]).toHaveTextContent('Esc');
    expect(caps[8].querySelector('svg')).toBeNull();
    expect(caps[9]).toHaveTextContent('Del');
    expect(caps[10]).toHaveTextContent('K');
  });

  it('swaps symbol characters typed as children for the same icons and keeps a spoken label', () => {
    const { container } = render(<Kbd>⌘K</Kbd>);
    const kbd = container.querySelector('kbd')!;
    expect(kbd.querySelector('.ds-kbd__icon')).toHaveAttribute('data-icon', 'key-command');
    expect(kbd).not.toHaveAttribute('aria-label');
    expect(kbd).toHaveTextContent('Command K');
  });

  it('speaks glyph keys through visually hidden text, not a prohibited aria-label on <kbd>', () => {
    const { container } = render(<Kbd keys={['cmd', 'shift', 'enter', 'up', 'esc', 'K']} />);
    const caps = [...container.querySelectorAll('kbd')];
    caps.forEach((cap) => expect(cap).not.toHaveAttribute('aria-label'));
    const spoken = caps.map((cap) => cap.querySelector('.ds-kbd__label')?.textContent ?? null);
    expect(spoken).toEqual(['Command', 'Shift', 'Enter', 'Arrow up', 'Escape', null]);
    // The glyph itself is hidden so it is not read twice.
    expect(caps[0].querySelector('.ds-kbd__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Esc')).toHaveAttribute('aria-hidden', 'true');
  });

  it('omits the separator by default and renders it aria-hidden when given', () => {
    const { container, rerender } = render(<Kbd keys={['ctrl', 'C']} />);
    expect(container.querySelector('.ds-kbd-group__separator')).not.toBeInTheDocument();
    rerender(<Kbd keys={['ctrl', 'C']} separator="+" />);
    const sep = container.querySelector('.ds-kbd-group__separator');
    expect(sep).toHaveTextContent('+');
    expect(sep).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('.ds-kbd-group__separator')).toHaveLength(1);
  });

  it.each(['sm', 'md'] as const)('applies the %s size to caps and group', (size) => {
    const { container } = render(<Kbd keys={['alt', 'F4']} size={size} />);
    expect(container.firstElementChild).toHaveClass(`ds-kbd-group--${size}`);
    container.querySelectorAll('kbd').forEach((k) => expect(k).toHaveClass(`ds-kbd--${size}`));
  });

  it('forwards refs, merges className and spreads rest props in both modes', () => {
    const single = createRef<HTMLElement>();
    const group = createRef<HTMLElement>();
    render(
      <>
        <Kbd ref={single} className="a" data-testid="single">K</Kbd>
        <Kbd ref={group} keys={['cmd', 'K']} className="b" data-testid="group" />
      </>,
    );
    expect(single.current).toBe(screen.getByTestId('single'));
    expect(single.current).toHaveClass('ds-kbd', 'a');
    expect(group.current).toBe(screen.getByTestId('group'));
    expect(group.current).toHaveClass('ds-kbd-group', 'b');
  });
});
