import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders an accessible button with type="button" by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    expect(button).toHaveClass('ds-button', 'ds-button--primary', 'ds-button--md');
  });

  it('applies variant and size classes', () => {
    render(<Button variant="danger" size="lg">Delete</Button>);
    expect(screen.getByRole('button')).toHaveClass('ds-button--danger', 'ds-button--lg');
  });

  it.each(['xs', 'sm', 'md', 'lg'] as const)('applies the %s size class', (size) => {
    render(<Button size={size}>Sized</Button>);
    expect(screen.getByRole('button')).toHaveClass(`ds-button--${size}`);
  });

  it.each(['positive', 'warning', 'lavender'] as const)('supports the solid %s variant', (variant) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole('button')).toHaveClass(`ds-button--${variant}`);
  });

  it.each(['accent', 'positive', 'warning', 'danger', 'lavender'] as const)('toned secondary-%s also carries the secondary class', (tone) => {
    render(<Button variant={`secondary-${tone}`}>Go</Button>);
    expect(screen.getByRole('button')).toHaveClass('ds-button--secondary', `ds-button--secondary-${tone}`);
  });

  it('supports the soft variant', () => {
    render(<Button variant="soft">Soft</Button>);
    expect(screen.getByRole('button')).toHaveClass('ds-button--soft');
  });

  it('fires onClick from mouse and keyboard (Enter + Space)', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole('button'));
    await user.tab();
    await user.tab({ shift: true });
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it('is reachable with Tab', async () => {
    const user = userEvent.setup();
    render(<Button>Focus me</Button>);
    await user.tab();
    expect(screen.getByRole('button')).toHaveFocus();
  });

  it('does not fire onClick when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Go</Button>);
    await user.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is busy, stays focusable and ignores clicks while loading', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.tab();
    expect(button).toHaveFocus();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('hides decorative icons from assistive tech', () => {
    render(<Button leadingIcon="+">Add</Button>);
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('acts as a toggle button when selected is set', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(<Button selected={false} onClick={onClick}>Bold</Button>);
    const button = screen.getByRole('button', { name: 'Bold', pressed: false });
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
    rerender(<Button selected onClick={onClick}>Bold</Button>);
    expect(screen.getByRole('button', { name: 'Bold', pressed: true })).toBe(button);
  });

  it('is not a toggle unless selected is set', () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
  });

  it('forwards refs and extra props', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} data-testid="b" type="submit">Send</Button>);
    expect(ref.current).toBe(screen.getByTestId('b'));
    expect(ref.current).toHaveAttribute('type', 'submit');
  });

  it('stays focusable but ignores clicks while aria-disabled', async () => {
    const onClick = vi.fn();
    render(<Button aria-disabled="true" onClick={onClick}>Next</Button>);
    const button = screen.getByRole('button', { name: 'Next' });
    button.focus();
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
    expect(button).toHaveFocus();
  });

  it('renders icon names in the front and tail slots, hidden and with tighter padding on that side', () => {
    const { container } = render(
      <Button leadingIcon="add" trailingIcon="alt-arrow-down">
        New
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'New' });
    expect(container.querySelector('.ds-button__icon--leading [data-icon="add"]')).toBeInTheDocument();
    expect(container.querySelector('.ds-button__icon--trailing [data-icon="alt-arrow-down"]')).toBeInTheDocument();
    expect(button).toHaveClass('ds-button--with-leading', 'ds-button--with-trailing');
  });

  it('still accepts any node in a slot', () => {
    render(<Button trailingIcon={<span data-testid="count">3</span>}>Inbox</Button>);
    expect(screen.getByTestId('count').closest('.ds-button__icon--trailing')).toBeInTheDocument();
  });

  it('swaps the front slot for the spinner and hides the tail while loading', () => {
    const { container } = render(
      <Button loading leadingIcon="add" trailingIcon="arrow-right">
        Save
      </Button>,
    );
    expect(container.querySelector('.ds-button__spinner')).toBeInTheDocument();
    expect(container.querySelector('[data-icon]')).toBeNull();
  });

  it('becomes a square icon-only button without a label', () => {
    render(<Button variant="ghost" leadingIcon="settings" aria-label="Settings" />);
    const button = screen.getByRole('button', { name: 'Settings' });
    expect(button).toHaveClass('ds-button--icon-only');
    expect(button.querySelector('.ds-button__label')).toBeNull();
  });
});
