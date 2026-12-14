import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Citation, SourceCard, SourceList, sourceHost } from './Citation';

describe('sourceHost', () => {
  it('returns the host without www, or undefined', () => {
    expect(sourceHost('https://www.example.com/a')).toBe('example.com');
    expect(sourceHost('not a url')).toBeUndefined();
    expect(sourceHost(undefined)).toBeUndefined();
  });
});

describe('Citation', () => {
  it('is a link named with its number and source title, opening in a new tab', () => {
    render(<Citation index={1} title="Annual report" href="https://example.com/report" />);
    const link = screen.getByRole('link', { name: 'Source 1: Annual report (opens in a new tab)' });
    expect(link).toHaveTextContent('1');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('drops unsafe URLs', () => {
    render(<Citation index={2} title="Bad" href="javascript:alert(1)" showTip={false} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByText('2')).not.toHaveAttribute('href');
  });

  it('moves focus to its SourceCard when it points at one', async () => {
    const user = userEvent.setup();
    render(
      <>
        <p>
          Revenue grew <Citation index={1} title="Q3 report" targetId="src-1" />.
        </p>
        <SourceCard id="src-1" index={1} title="Q3 report" />
      </>,
    );
    const link = screen.getByRole('link', { name: 'Source 1: Q3 report' });
    expect(link).toHaveAttribute('href', '#src-1');
    await user.click(link);
    expect(document.getElementById('src-1')).toHaveFocus();
  });

  it('shows the title and source in a tip on focus and hover, and closes it on Escape', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <p>
        Text <Citation index={3} title="Docs home" href="https://docs.example.com" />
      </p>,
    );
    await user.tab();
    const tip = container.querySelector('.ds-citation__tip');
    expect(tip).toHaveTextContent('Docs home');
    expect(tip).toHaveTextContent('docs.example.com');
    // Only spans inside the paragraph, so the markup stays valid.
    expect(container.querySelectorAll('p div, p p')).toHaveLength(0);
    await user.keyboard('{Escape}');
    expect(container.querySelector('.ds-citation__tip')).toBeNull();
    expect(screen.getByRole('link')).toHaveFocus();
    await user.hover(screen.getByRole('link'));
    expect(container.querySelector('.ds-citation__tip')).toBeInTheDocument();
    await user.unhover(screen.getByRole('link'));
    expect(container.querySelector('.ds-citation__tip')).toBeNull();
  });
});

describe('SourceCard and SourceList', () => {
  it('renders a labelled list of source links', () => {
    render(
      <SourceList>
        <SourceCard index={1} title="Q3 report" href="https://example.com/q3" snippet="Revenue up 12%" />
        <SourceCard index={2} title="Press release" href="https://news.example.org/p" />
      </SourceList>,
    );
    const list = screen.getByRole('list', { name: 'Sources' });
    expect(list.querySelectorAll('li')).toHaveLength(2);
    const first = screen.getByRole('link', { name: /Source 1.*Q3 report.*opens in a new tab/ });
    expect(first).toHaveAttribute('href', 'https://example.com/q3');
    expect(first).toHaveTextContent('example.com');
    expect(first).toHaveTextContent('Revenue up 12%');
  });
});
