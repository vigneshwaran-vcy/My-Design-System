import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Reasoning } from './Reasoning';

describe('Reasoning', () => {
  it('is a disclosure button that shows and hides the reasoning', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Reasoning duration={4} onOpenChange={onOpenChange}>Checked the calendar first.</Reasoning>);
    const trigger = screen.getByRole('button', { name: 'Thought for 4s' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Checked the calendar first.')).not.toBeVisible();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Checked the calendar first.')).toBeVisible();
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(document.getElementById(trigger.getAttribute('aria-controls')!)).toHaveTextContent('Checked');
  });

  it('opens from the keyboard', async () => {
    const user = userEvent.setup();
    render(<Reasoning>Steps</Reasoning>);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard(' ');
    expect(screen.getByRole('button')).toHaveAttribute('aria-expanded', 'false');
  });

  it('says "Thinking…" with the AI ring while thinking', () => {
    const { container } = render(<Reasoning status="thinking">…</Reasoning>);
    expect(screen.getByRole('button', { name: 'Thinking…' })).toBeInTheDocument();
    expect(container.querySelector('.ds-reasoning__ring')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('ds-reasoning--thinking');
  });

  it('formats long durations and accepts a custom title', () => {
    const { rerender } = render(<Reasoning duration={75}>x</Reasoning>);
    expect(screen.getByRole('button', { name: 'Thought for 1m 15s' })).toBeInTheDocument();
    rerender(<Reasoning title="Searched 12 sources">x</Reasoning>);
    expect(screen.getByRole('button', { name: 'Searched 12 sources' })).toBeInTheDocument();
  });

  it('is a plain label, not a button, without content', () => {
    render(<Reasoning status="thinking" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Thinking…')).toBeInTheDocument();
  });
});
