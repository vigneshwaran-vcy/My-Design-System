import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ChatThread } from './ChatThread';

const setMetrics = (el: HTMLElement, { scrollHeight, clientHeight, scrollTop }: Record<string, number>) => {
  Object.defineProperty(el, 'scrollHeight', { configurable: true, value: scrollHeight });
  Object.defineProperty(el, 'clientHeight', { configurable: true, value: clientHeight });
  el.scrollTop = scrollTop;
};

describe('ChatThread', () => {
  it('is a named, focusable log', () => {
    render(<ChatThread label="Chat with Atlas"><p>Hi</p></ChatThread>);
    const log = screen.getByRole('log', { name: 'Chat with Atlas' });
    expect(log).toHaveAttribute('tabindex', '0');
  });

  it('can be focused from the keyboard to scroll the history', async () => {
    const user = userEvent.setup();
    render(<ChatThread><p>Hi</p></ChatThread>);
    await user.tab();
    expect(screen.getByRole('log')).toHaveFocus();
  });

  it('marks the log busy while a reply streams and announces it once', () => {
    const { rerender } = render(<ChatThread busy><p>Hi</p></ChatThread>);
    expect(screen.getByRole('log')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Assistant is writing a reply');
    rerender(<ChatThread><p>Hi</p></ChatThread>);
    expect(screen.getByRole('log')).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('shows the empty slot when there are no messages', () => {
    render(<ChatThread empty={<p>Ask me anything</p>}>{[[], false, null]}</ChatThread>);
    expect(screen.getByText('Ask me anything')).toBeInTheDocument();
  });

  it('offers "Jump to latest" when new content arrives while scrolled up, and jumps on click', async () => {
    const { rerender } = render(<ChatThread><p>One</p></ChatThread>);
    const log = screen.getByRole('log');
    setMetrics(log, { scrollHeight: 1000, clientHeight: 300, scrollTop: 100 });
    fireEvent.scroll(log);
    rerender(<ChatThread><p>One</p><p>Two</p></ChatThread>);
    // MutationObserver callbacks run as microtasks.
    await act(async () => {});
    const jump = screen.getByRole('button', { name: 'Jump to latest' });
    await userEvent.setup().click(jump);
    expect(log.scrollTop).toBe(1000);
    expect(screen.queryByRole('button', { name: 'Jump to latest' })).toBeNull();
  });
});
