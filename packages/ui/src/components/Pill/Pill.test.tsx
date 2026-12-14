import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Pill, PillContainer } from './Pill';

function Pills({ initial = ['Acme', 'Globex', 'Initech'] }: { initial?: string[] }) {
  const [items, setItems] = useState(initial);
  return (
    <PillContainer label="Selected accounts">
      {items.map((name) => (
        <Pill key={name} label={name} onRemove={() => setItems((all) => all.filter((n) => n !== name))} />
      ))}
    </PillContainer>
  );
}

describe('Pill', () => {
  it('renders a label with its variant class', () => {
    render(<Pill label="Acme" variant="accent" data-testid="p" />);
    expect(screen.getByTestId('p')).toHaveClass('ds-pill', 'ds-pill--accent');
    expect(screen.getByText('Acme')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('shows a labelled remove button when removable and calls onRemove on click', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Pill label="Acme" onRemove={onRemove} />);
    await user.click(screen.getByRole('button', { name: 'Remove Acme' }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it('removes with Backspace or Delete from the focused remove button', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Pill label="Acme" onRemove={onRemove} />);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Remove Acme' })).toHaveFocus();
    await user.keyboard('{Backspace}');
    await user.keyboard('{Delete}');
    expect(onRemove).toHaveBeenCalledTimes(2);
  });

  it('supports every tone and the dashed empty style', () => {
    const tones = ['neutral', 'gray', 'accent', 'success', 'warn', 'danger', 'purple', 'pink', 'sky', 'dashed'] as const;
    tones.forEach((variant) => {
      const { unmount } = render(<Pill label={variant} variant={variant} data-testid="p" />);
      expect(screen.getByTestId('p')).toHaveClass(`ds-pill--${variant}`);
      unmount();
    });
  });

  it('renders a decorative status dot, but not alongside an icon or avatar', () => {
    const { container, rerender } = render(<Pill label="Online" variant="success" dot />);
    expect(container.querySelector('.ds-pill__dot')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Online')).toBeInTheDocument();
    rerender(<Pill label="Online" dot icon="user" />);
    expect(container.querySelector('.ds-pill__dot')).toBeNull();
  });

  it('renders a leading icon or avatar as decoration', () => {
    const { rerender, container } = render(<Pill label="Acme" icon="user" />);
    expect(container.querySelector('.ds-pill__icon svg')).toHaveAttribute('aria-hidden', 'true');
    rerender(<Pill label="Acme" avatar={<span data-testid="avatar" />} />);
    expect(screen.getByTestId('avatar').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('cannot be removed while disabled', () => {
    render(<Pill label="Acme" disabled onRemove={() => {}} data-testid="p" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByTestId('p')).toHaveAttribute('aria-disabled', 'true');
  });

  it('forwards refs and rest props', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Pill ref={ref} label="Acme" data-testid="p" />);
    expect(ref.current).toBe(screen.getByTestId('p'));
  });
});

describe('PillContainer', () => {
  it('is a labelled grid of pill rows with one tab stop and no aria-selected', async () => {
    const user = userEvent.setup();
    render(<Pills />);
    const grid = screen.getByRole('grid', { name: 'Selected accounts' });
    const rows = within(grid).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveAccessibleName('Acme');
    expect(rows[0]).not.toHaveAttribute('aria-selected');
    const cells = within(rows[0]).getAllByRole('gridcell');
    expect(cells).toHaveLength(2);
    expect(cells[0]).toHaveAccessibleDescription('Press Delete or Backspace to remove.');
    expect(within(cells[1]).getByRole('button', { name: 'Remove Acme' })).toBeInTheDocument();
    const labels = screen.getAllByRole('gridcell', { name: /^(Acme|Globex|Initech)$/ });
    expect(labels.map((o) => o.tabIndex)).toEqual([0, -1, -1]);
    await user.tab();
    expect(labels[0]).toHaveFocus();
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('does not nest the remove button inside another interactive role', () => {
    render(<Pills />);
    for (const button of screen.getAllByRole('button')) {
      expect(button.parentElement).toHaveAttribute('role', 'gridcell');
      expect(button.closest('[role="option"]')).toBeNull();
    }
  });

  it('moves focus with arrows, Home and End', async () => {
    const user = userEvent.setup();
    render(<Pills />);
    const cell = (name: string) => screen.getByRole('gridcell', { name });
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(cell('Globex')).toHaveFocus();
    expect(cell('Globex')).toHaveAttribute('tabindex', '0');
    await user.keyboard('{End}');
    expect(cell('Initech')).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(cell('Acme')).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(cell('Initech')).toHaveFocus();
    await user.keyboard('{Home}');
    expect(cell('Acme')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(cell('Globex')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(cell('Acme')).toHaveFocus();
  });

  it('removes the focused pill with Backspace/Delete and focuses its neighbour', async () => {
    const user = userEvent.setup();
    render(<Pills />);
    await user.tab();
    await user.keyboard('{ArrowRight}{Delete}');
    expect(screen.queryByRole('row', { name: 'Globex' })).toBeNull();
    expect(screen.getByRole('gridcell', { name: 'Initech' })).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(screen.getByRole('gridcell', { name: 'Acme' })).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(screen.queryAllByRole('row')).toHaveLength(0);
    expect(screen.getByRole('grid')).toHaveFocus();
  });

  it('keeps remove buttons out of the tab order inside a container', () => {
    render(<Pills />);
    for (const button of screen.getAllByRole('button', { hidden: true })) expect(button).toHaveAttribute('tabindex', '-1');
  });

  it('forwards refs', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <PillContainer ref={ref} label="Tags">
        <Pill label="One" />
      </PillContainer>,
    );
    expect(ref.current).toBe(screen.getByRole('grid'));
  });

  describe('clickable and linked', () => {
    it('renders the label as a button when onClick is set, and keeps the remove button separate', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();
      const onRemove = vi.fn();
      render(<Pill label="Status: Open" onClick={onClick} onRemove={onRemove} data-testid="p" />);
      expect(screen.getByTestId('p')).toHaveClass('ds-pill--interactive');
      await user.click(screen.getByRole('button', { name: 'Status: Open' }));
      expect(onClick).toHaveBeenCalledOnce();
      expect(onRemove).not.toHaveBeenCalled();
      await user.click(screen.getByRole('button', { name: 'Remove Status: Open' }));
      expect(onRemove).toHaveBeenCalledOnce();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('renders an anchor when href is set, with link props', () => {
      render(<Pill label="Design" href="/tags/design" linkProps={{ target: '_blank', rel: 'noreferrer' }} />);
      const link = screen.getByRole('link', { name: 'Design' });
      expect(link).toHaveAttribute('href', '/tags/design');
      expect(link).toHaveAttribute('target', '_blank');
    });

    it('drops unsafe link schemes', () => {
      render(<Pill label="Bad" href="javascript:alert(1)" />);
      expect(screen.getByText('Bad')).not.toHaveAttribute('href');
    });

    it('is inert when disabled, and plain text without onClick or href', () => {
      const { rerender } = render(<Pill label="Closed" onClick={() => {}} disabled />);
      expect(screen.queryByRole('button')).toBeNull();
      rerender(<Pill label="Plain" />);
      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.queryByRole('link')).toBeNull();
    });

    it('stays a selected value inside a PillContainer (no click target)', () => {
      render(
        <PillContainer label="Selected">
          <Pill label="Acme" onClick={() => {}} />
        </PillContainer>,
      );
      expect(screen.getByRole('row')).not.toHaveClass('ds-pill--interactive');
      expect(screen.queryByRole('button', { name: 'Acme' })).toBeNull();
    });
  });
});
