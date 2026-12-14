import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ButtonIcon } from '../ButtonIcon';
import { MessageActions } from './MessageActions';

describe('MessageActions', () => {
  it('is a named toolbar with only the actions that have handlers', () => {
    render(<MessageActions onRegenerate={() => {}} />);
    expect(screen.getByRole('toolbar', { name: 'Message actions' })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Regenerate' })).toBeInTheDocument();
  });

  it('copies text and confirms with "Copied"', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<MessageActions copyText="Hello" onCopy={onCopy} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(writeText).toHaveBeenCalledWith('Hello');
    expect(onCopy).toHaveBeenCalled();
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard');
  });

  it('toggles feedback with aria-pressed and announces thanks', async () => {
    const user = userEvent.setup();
    const onFeedbackChange = vi.fn();
    render(<MessageActions onFeedbackChange={onFeedbackChange} />);
    const up = screen.getByRole('button', { name: 'Good response' });
    const down = screen.getByRole('button', { name: 'Bad response' });
    expect(up).toHaveAttribute('aria-pressed', 'false');
    await user.click(up);
    expect(up).toHaveAttribute('aria-pressed', 'true');
    expect(onFeedbackChange).toHaveBeenLastCalledWith('up');
    expect(screen.getByRole('status')).toHaveTextContent('Thanks for your feedback');
    await user.click(down);
    expect(up).toHaveAttribute('aria-pressed', 'false');
    expect(down).toHaveAttribute('aria-pressed', 'true');
    await user.click(down);
    expect(onFeedbackChange).toHaveBeenLastCalledWith(null);
  });

  it('has one Tab stop and moves with arrows, Home and End', async () => {
    const user = userEvent.setup();
    render(
      <MessageActions copyText="x" onRegenerate={() => {}} onFeedbackChange={() => {}}>
        <ButtonIcon icon="share" label="Share" variant="bare" />
      </MessageActions>,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons.filter((b) => b.getAttribute('tabindex') === '0')).toHaveLength(1);
    await user.tab();
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Regenerate' })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('button', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Share' })).toHaveFocus();
    await user.keyboard('{Home}');
    expect(screen.getByRole('button', { name: 'Copy' })).toHaveFocus();
    // Tab leaves the toolbar instead of walking every button.
    await user.tab();
    await waitFor(() => expect(document.body).toHaveFocus());
  });
});
