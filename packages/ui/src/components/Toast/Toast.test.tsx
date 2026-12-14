import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast, type ToastOptions, type ToastProviderProps } from './Toast';

function Trigger({ options, label = 'Notify' }: { options: ToastOptions; label?: string }) {
  const { toast } = useToast();
  return <button onClick={() => toast(options)}>{label}</button>;
}

const renderWithProvider = (options: ToastOptions, provider: Partial<ToastProviderProps> = {}) =>
  render(
    <ToastProvider {...provider}>
      <Trigger options={options} />
    </ToastProvider>,
  );

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // RTL's asyncWrapper drains a setTimeout(0) and only advances fake timers through a `jest` global.
    vi.stubGlobal('jest', { advanceTimersByTime: (ms: number) => vi.advanceTimersByTime(ms) });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

  it('renders a labelled notifications region', () => {
    renderWithProvider({ title: 'Saved' });
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveClass('ds-toast-viewport', 'ds-toast-viewport--bottom-right');
  });

  it('applies the position modifier', () => {
    renderWithProvider({ title: 'Saved' }, { position: 'top-right' });
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveClass('ds-toast-viewport--top-right');
  });

  it('shows a status toast with title, description and variant class', async () => {
    const user = setup();
    renderWithProvider({ title: 'Saved', description: 'All changes stored.', variant: 'success' });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    const toast = screen.getByRole('group', { name: 'Saved' });
    expect(toast).toHaveClass('ds-toast', 'ds-toast--success');
    expect(toast).toHaveTextContent('Saved');
    expect(toast).toHaveTextContent('All changes stored.');
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it('sizes the status icon from the content: title xs, plus description sm, plus action md', async () => {
    const user = setup();
    const { unmount } = renderWithProvider({ title: 'Saved', variant: 'success' });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('group', { name: /Saved|Deleted/ })).toHaveClass('ds-toast--icon-xs');
    expect(document.querySelector('.ds-toast__icon')).toHaveClass('ds-status-icon--xs');
    unmount();

    renderWithProvider({ title: 'Saved', description: 'All changes stored.', variant: 'success' });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('group', { name: /Saved|Deleted/ })).toHaveClass('ds-toast--icon-sm');
    expect(document.querySelector('.ds-toast__icon')).toHaveClass('ds-status-icon--sm');
  });

  it('uses the md icon when the toast has an action', async () => {
    const user = setup();
    renderWithProvider({ title: 'Deleted', description: 'Item removed.', variant: 'info', action: { label: 'Undo', onClick: () => {} } });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('group', { name: /Saved|Deleted/ })).toHaveClass('ds-toast--icon-md');
    expect(document.querySelector('.ds-toast__icon')).toHaveClass('ds-status-icon--md');
  });

  it('announces the danger variant through the always-mounted assertive region, with its severity', async () => {
    const user = setup();
    renderWithProvider({ title: 'Payment failed', variant: 'danger' });
    const alert = screen.getByRole('alert');
    const status = screen.getByRole('status');
    // Both live regions exist before any toast is shown.
    expect(alert).toBeEmptyDOMElement();
    expect(status).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('group', { name: 'Payment failed' })).toHaveClass('ds-toast--danger');
    expect(alert).toHaveTextContent('Error: Payment failed');
    expect(status).toBeEmptyDOMElement();
  });

  it('announces other variants politely with the severity word, title and description', async () => {
    const user = setup();
    renderWithProvider({ title: 'Saved', description: 'All changes stored.', variant: 'success' });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    expect(screen.getByRole('status')).toHaveTextContent('Success: Saved All changes stored.');
    expect(screen.getByRole('alert')).toBeEmptyDOMElement();
  });

  it('auto-dismisses after the default 8000ms', async () => {
    const user = setup();
    renderWithProvider({ title: 'Saved' });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => vi.advanceTimersByTime(7999));
    expect(screen.getByRole('group', { name: 'Saved' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('group', { name: 'Saved' })).not.toBeInTheDocument();
  });

  it('never auto-dismisses a toast with an action', async () => {
    const user = setup();
    renderWithProvider({ title: 'Archived', duration: 1000, action: { label: 'Undo', onClick: () => {} } });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole('group', { name: 'Archived' })).toBeInTheDocument();
  });

  it('respects a custom duration and the provider default', async () => {
    const user = setup();
    render(
      <ToastProvider duration={1000}>
        <Trigger options={{ title: 'Quick toast' }} label="Fire quick" />
        <Trigger options={{ title: 'Slow toast', duration: 3000 }} label="Fire slow" />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Fire quick' }));
    await user.click(screen.getByRole('button', { name: 'Fire slow' }));
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole('group', { name: 'Quick toast' })).not.toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Slow toast' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.queryByRole('group', { name: 'Slow toast' })).not.toBeInTheDocument();
  });

  it('keeps a duration: 0 toast until dismissed with the close button', async () => {
    const user = setup();
    renderWithProvider({ title: 'Sticky', duration: 0 });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole('group', { name: 'Sticky' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('group', { name: 'Sticky' })).not.toBeInTheDocument();
  });

  it('pauses the timer on hover and resumes with the remaining time on leave', async () => {
    const user = setup();
    renderWithProvider({ title: 'Saved', duration: 1000 });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    act(() => vi.advanceTimersByTime(600));
    await user.hover(screen.getByRole('group', { name: 'Saved' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole('group', { name: 'Saved' })).toBeInTheDocument();
    await user.unhover(screen.getByRole('group', { name: 'Saved' }));
    act(() => vi.advanceTimersByTime(399));
    expect(screen.getByRole('group', { name: 'Saved' })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.queryByRole('group', { name: 'Saved' })).not.toBeInTheDocument();
  });

  it('runs the action and dismisses the toast', async () => {
    const user = setup();
    const onClick = vi.fn();
    renderWithProvider({ title: 'Archived', action: { label: 'Undo', onClick } });
    await user.click(screen.getByRole('button', { name: 'Notify' }));
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.queryByRole('group', { name: 'Archived' })).not.toBeInTheDocument();
  });

  it('stacks toasts, exposes dismiss(id) and dismissAll(), and updates a toast by id', async () => {
    const user = setup();
    function Controls() {
      const { toast, dismiss, dismissAll, toasts } = useToast();
      return (
        <>
          <button onClick={() => toast({ id: 'a', title: 'A' })}>A</button>
          <button onClick={() => toast({ id: 'a', title: 'A updated' })}>Update A</button>
          <button onClick={() => toast({ title: 'B' })}>B</button>
          <button onClick={() => dismiss('a')}>Dismiss A</button>
          <button onClick={dismissAll}>Clear</button>
          <span data-testid="count">{toasts.length}</span>
        </>
      );
    }
    render(
      <ToastProvider>
        <Controls />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'A' }));
    await user.click(screen.getByRole('button', { name: 'B' }));
    expect(screen.getAllByRole('group')).toHaveLength(2);
    expect(screen.getAllByRole('group')[0].parentElement).toBe(screen.getByRole('region'));
    await user.click(screen.getByRole('button', { name: 'Update A' }));
    expect(screen.getAllByRole('group')).toHaveLength(2);
    expect(screen.getByRole('group', { name: 'A updated' })).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dismiss A' }));
    expect(screen.queryByRole('group', { name: 'A updated' })).not.toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear' }));
    expect(screen.queryAllByRole('group')).toHaveLength(0);
  });

  it('moves focus to the next toast when a focused toast is dismissed, then back to where it came from', async () => {
    const user = setup();
    render(
      <ToastProvider>
        <Trigger options={{ id: 'one', title: 'First', duration: 0 }} label="First" />
        <Trigger options={{ id: 'two', title: 'Second', duration: 0 }} label="Second" />
      </ToastProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'First' }));
    await user.click(screen.getByRole('button', { name: 'Second' }));
    const opener = screen.getByRole('button', { name: 'Second' });
    expect(opener).toHaveFocus();
    // Move into the first toast's close button from the page.
    const first = screen.getByRole('group', { name: 'First' });
    act(() => within(first).getByRole('button', { name: 'Dismiss' }).focus());
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('group', { name: 'First' })).not.toBeInTheDocument();
    const second = screen.getByRole('group', { name: 'Second' });
    expect(within(second).getByRole('button', { name: 'Dismiss' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('group', { name: 'Second' })).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('throws a helpful error when useToast is used outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Trigger options={{ title: 'x' }} />)).toThrow(/within a <ToastProvider>/);
    spy.mockRestore();
  });
});
