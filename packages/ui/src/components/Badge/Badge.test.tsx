import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders a span with the default classes', () => {
    render(<Badge data-testid="b">New</Badge>);
    const badge = screen.getByTestId('b');
    expect(badge.tagName).toBe('SPAN');
    expect(badge).toHaveTextContent('New');
    expect(badge).toHaveClass('ds-badge', 'ds-badge--neutral', 'ds-badge--subtle', 'ds-badge--md');
  });

  it.each(['neutral', 'accent', 'success', 'warn', 'danger', 'outline'] as const)('applies the %s variant class', (variant) => {
    render(<Badge data-testid="b" variant={variant}>x</Badge>);
    expect(screen.getByTestId('b')).toHaveClass(`ds-badge--${variant}`);
  });

  it('applies appearance and size classes', () => {
    render(<Badge data-testid="b" appearance="solid" size="sm">x</Badge>);
    expect(screen.getByTestId('b')).toHaveClass('ds-badge--solid', 'ds-badge--sm');
  });

  it('renders a decorative dot and icon hidden from assistive tech', () => {
    const { container } = render(<Badge dot icon="★">Featured</Badge>);
    expect(container.querySelector('.ds-badge__dot')).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('.ds-badge__icon')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('has no remove button: removable chips are Pills', () => {
    render(<Badge>Design</Badge>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('forwards refs and extra props', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<Badge ref={ref} data-testid="b" title="hi">x</Badge>);
    expect(ref.current).toBe(screen.getByTestId('b'));
    expect(ref.current).toHaveAttribute('title', 'hi');
  });
});

describe('Badge ai variant', () => {
  it('marks AI content with the ai class and keeps its text', () => {
    render(<Badge variant="ai">AI generated</Badge>);
    const badge = screen.getByText('AI generated').closest('.ds-badge');
    expect(badge).toHaveClass('ds-badge--ai');
  });
});
