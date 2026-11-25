import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { StatusIcon } from './StatusIcon';

describe('StatusIcon', () => {
  it('defaults to an md info disc and is decorative', () => {
    render(<StatusIcon data-testid="s" />);
    const el = screen.getByTestId('s');
    expect(el).toHaveClass('ds-status-icon', 'ds-status-icon--info', 'ds-status-icon--md');
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el.querySelector('svg')).toHaveAttribute('data-icon', 'info');
  });

  it('picks a glyph per variant and lets `icon` override it', () => {
    const { rerender } = render(<StatusIcon variant="success" data-testid="s" />);
    expect(screen.getByTestId('s').querySelector('svg')).toHaveAttribute('data-icon', 'check');
    rerender(<StatusIcon variant="warn" data-testid="s" />);
    expect(screen.getByTestId('s').querySelector('svg')).toHaveAttribute('data-icon', 'alert');
    rerender(<StatusIcon variant="danger" icon="trash" data-testid="s" />);
    expect(screen.getByTestId('s').querySelector('svg')).toHaveAttribute('data-icon', 'trash');
  });

  it('applies size classes', () => {
    render(<StatusIcon size="lg" data-testid="s" />);
    expect(screen.getByTestId('s')).toHaveClass('ds-status-icon--lg');
  });

  it('exposes an accessible name when `label` is set', () => {
    render(<StatusIcon variant="danger" label="Error" />);
    expect(screen.getByRole('img', { name: 'Error' })).toBeInTheDocument();
  });

  it('forwards ref and rest props', () => {
    const ref = createRef<HTMLSpanElement>();
    render(<StatusIcon ref={ref} className="extra" />);
    expect(ref.current).toHaveClass('ds-status-icon', 'extra');
  });
});
