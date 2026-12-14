import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Breadcrumb, type BreadcrumbItem } from './Breadcrumb';

const items: BreadcrumbItem[] = [
  { label: 'Workspace', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Billing API', href: '/projects/billing' },
  { label: 'Settings', href: '/projects/billing/settings' },
  { label: 'Webhooks' },
];

describe('Breadcrumb', () => {
  it('renders a nav labelled "Breadcrumb" containing an ordered list', () => {
    render(<Breadcrumb items={items} />);
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toHaveClass('ds-breadcrumb');
    expect(within(nav).getByRole('list')).toBeInTheDocument();
    expect(within(nav).getAllByRole('listitem')).toHaveLength(5);
  });

  it('allows overriding the aria-label', () => {
    render(<Breadcrumb items={items} aria-label="You are here" />);
    expect(screen.getByRole('navigation', { name: 'You are here' })).toBeInTheDocument();
  });

  it('marks the last item as the current page and does not link it', () => {
    render(<Breadcrumb items={items} />);
    const current = screen.getByText('Webhooks').closest('[aria-current]');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(current?.tagName).toBe('SPAN');
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });

  it('respects an explicit current flag', () => {
    render(<Breadcrumb items={[{ label: 'A', href: '/a', current: true }, { label: 'B', href: '/b' }]} />);
    expect(screen.getByText('A').closest('.ds-breadcrumb__link')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'B' })).not.toHaveAttribute('aria-current');
  });

  it('renders links with hrefs and hides separators and icons from assistive tech', () => {
    const { container } = render(<Breadcrumb items={items.slice(0, 2).map((i) => ({ ...i, icon: <svg /> }))} />);
    expect(screen.getByRole('link', { name: 'Workspace' })).toHaveAttribute('href', '/');
    const separators = container.querySelectorAll('.ds-breadcrumb__separator');
    expect(separators).toHaveLength(1);
    separators.forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'));
    container.querySelectorAll('.ds-breadcrumb__icon').forEach((i) => expect(i).toHaveAttribute('aria-hidden', 'true'));
  });

  it('accepts a custom separator', () => {
    render(<Breadcrumb items={items.slice(0, 2)} separator="/" />);
    expect(screen.getByText('/')).toHaveClass('ds-breadcrumb__separator');
  });

  it('collapses the middle behind an ellipsis button when maxItems is exceeded', () => {
    render(<Breadcrumb items={items} maxItems={3} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Workspace' })).toBeInTheDocument();
    expect(screen.queryByText('Projects')).not.toBeInTheDocument();
    expect(screen.getByText('Webhooks')).toBeInTheDocument();
    const ellipsis = screen.getByRole('button', { name: 'Show 3 more items' });
    // The button is replaced by the revealed crumbs, so it never claims a (stale) expanded state.
    expect(ellipsis).not.toHaveAttribute('aria-expanded');
  });

  it('keeps more trailing items when maxItems is larger', () => {
    render(<Breadcrumb items={items} maxItems={4} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('link', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Show 2 more items' })).toBeInTheDocument();
  });

  it('does not collapse when the trail fits', () => {
    render(<Breadcrumb items={items} maxItems={5} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('expands the trail from the keyboard and moves focus to the first revealed crumb', async () => {
    const user = userEvent.setup();
    render(<Breadcrumb items={items} maxItems={3} />);
    await user.tab();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Show 3 more items' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveFocus();
  });

  it('calls item onClick handlers', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((e) => e.preventDefault());
    render(<Breadcrumb items={[{ label: 'Home', href: '/', onClick }, { label: 'Here' }]} />);
    await user.click(screen.getByRole('link', { name: 'Home' }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('renders an onClick crumb without href as a button, never a clickable span', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onCurrent = vi.fn();
    render(<Breadcrumb items={[{ label: 'Home', onClick }, { label: 'Here', onClick: onCurrent }]} />);
    const home = screen.getByRole('button', { name: 'Home' });
    expect(home).toHaveAttribute('type', 'button');
    expect(home).toHaveClass('ds-breadcrumb__link');
    await user.tab();
    expect(home).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledOnce();
    // The current page stays a plain span with no click handler.
    const here = screen.getByText('Here').closest('.ds-breadcrumb__link')!;
    expect(here.tagName).toBe('SPAN');
    expect(here).toHaveAttribute('aria-current', 'page');
    await user.click(here);
    expect(onCurrent).not.toHaveBeenCalled();
  });

  it('focuses the first revealed crumb that can take focus after expanding', async () => {
    const user = userEvent.setup();
    const trail: BreadcrumbItem[] = [
      { label: 'Root', href: '/' },
      { label: 'Plain' },
      { label: 'Action', onClick: () => {} },
      { label: 'Leaf' },
    ];
    render(<Breadcrumb items={trail} maxItems={2} />);
    await user.click(screen.getByRole('button', { name: 'Show 2 more items' }));
    expect(screen.getByRole('button', { name: 'Action' })).toHaveFocus();
  });

  it('focuses the first revealed plain crumb (tabIndex -1) when none is focusable', async () => {
    const user = userEvent.setup();
    const trail: BreadcrumbItem[] = [{ label: 'Root', href: '/' }, { label: 'Section' }, { label: 'Leaf' }];
    render(<Breadcrumb items={trail} maxItems={2} />);
    await user.click(screen.getByRole('button', { name: 'Show 1 more item' }));
    const section = screen.getByText('Section').closest('.ds-breadcrumb__link')!;
    expect(section).toHaveAttribute('tabindex', '-1');
    expect(section).toHaveFocus();
  });

  it('forwards refs, merges className and spreads rest props', () => {
    const ref = createRef<HTMLElement>();
    render(<Breadcrumb ref={ref} items={items} className="custom" data-testid="bc" />);
    expect(ref.current).toBe(screen.getByTestId('bc'));
    expect(ref.current).toHaveClass('ds-breadcrumb', 'custom');
  });

  it('does not render script URLs as links', () => {
    render(<Breadcrumb items={[{ label: 'Evil', href: 'javascript:alert(1)' }, { label: 'Here' }]} />);
    expect(screen.getByText('Evil').closest('a')).not.toHaveAttribute('href');
  });
});
