import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PromptSuggestions } from './PromptSuggestions';

const items = [
  { label: 'Summarise this thread', icon: 'document-text' as const, description: 'Key points and owners' },
  { label: 'Draft a reply', prompt: 'Draft a polite reply to the last email' },
];

describe('PromptSuggestions', () => {
  it('is a named group of buttons in a list', () => {
    render(<PromptSuggestions items={items} label="Try asking" />);
    expect(screen.getByRole('group', { name: 'Try asking' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Summarise this thread' })).toBeInTheDocument();
  });

  it('calls onSelect with the item from click and keyboard', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<PromptSuggestions items={items} onSelect={onSelect} />);
    await user.click(screen.getByRole('button', { name: 'Summarise this thread' }));
    expect(onSelect).toHaveBeenLastCalledWith(items[0]);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenLastCalledWith(items[1]);
  });

  it('shows descriptions only in the card variant', () => {
    const { rerender } = render(<PromptSuggestions items={items} />);
    expect(screen.queryByText('Key points and owners')).toBeNull();
    rerender(<PromptSuggestions items={items} variant="card" />);
    expect(screen.getByRole('button', { name: /Summarise this thread\s*Key points and owners/ })).toBeInTheDocument();
  });

  it('uses a visible label as a paragraph instead of aria-label', () => {
    render(<PromptSuggestions items={items} label="Follow-ups" showLabel />);
    expect(screen.getByText('Follow-ups').tagName).toBe('P');
  });

  it('disables every suggestion', () => {
    render(<PromptSuggestions items={items} disabled />);
    screen.getAllByRole('button').forEach((b) => expect(b).toBeDisabled());
  });
});
