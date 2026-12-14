import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card, CardBody, CardDetails, CardFooter, CardHeader } from './Card';

describe('Card', () => {
  it('renders as a div with default variant and padding', () => {
    render(<Card data-testid="card">Hi</Card>);
    const card = screen.getByTestId('card');
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass('ds-card', 'ds-card--elevated', 'ds-card--padding-md');
  });

  it('can render as a labelled region landmark', () => {
    render(
      <Card as="section" aria-labelledby="plan-title">
        <CardHeader title="Plan" titleId="plan-title" />
      </Card>,
    );
    expect(screen.getByRole('region', { name: 'Plan' })).toBeInTheDocument();
  });

  it('renders header title as a heading at the requested level', () => {
    render(
      <Card>
        <CardHeader title="Settings" titleAs="h2" description="Manage things" action={<button>Edit</button>} />
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Manage things')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });

  it('applies variant and padding classes', () => {
    render(<Card data-testid="card" variant="outlined" padding="lg" />);
    expect(screen.getByTestId('card')).toHaveClass('ds-card--outlined', 'ds-card--padding-lg');
  });

  it('supports the ai variant and interactive cards', () => {
    render(<Card data-testid="card" variant="ai" interactive />);
    expect(screen.getByTestId('card')).toHaveClass('ds-card--ai', 'ds-card--interactive');
  });

  it('renders body and footer slots', () => {
    render(
      <Card>
        <CardBody>Body</CardBody>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText('Body')).toHaveClass('ds-card__body');
    expect(screen.getByText('Footer')).toHaveClass('ds-card__footer');
  });

  describe('record rows', () => {
    it('renders media, a linked title, actions, and key/value details', () => {
      render(
        <Card variant="plain" padding="sm" data-testid="c">
          <CardHeader
            compact
            title="Acme Corporation"
            href="/accounts/acme"
            media={<span data-testid="media">A</span>}
            action={<button type="button">Acme actions</button>}
          />
          <CardDetails items={[{ label: 'Owner', value: 'Ada Lovelace' }, { label: 'Stage', value: 'Negotiation' }]} />
        </Card>,
      );
      expect(screen.getByTestId('c')).toHaveClass('ds-card--plain');
      expect(screen.getByTestId('media').parentElement).toHaveClass('ds-card__media');
      expect(screen.getByRole('link', { name: 'Acme Corporation' })).toHaveAttribute('href', '/accounts/acme');
      expect(screen.getByRole('heading', { name: 'Acme Corporation' }).parentElement?.parentElement).toHaveClass('ds-card__header--compact');
      expect(screen.getByRole('button', { name: 'Acme actions' })).toBeInTheDocument();
      expect(screen.getByText('Owner').tagName).toBe('DT');
      expect(screen.getByText('Ada Lovelace').tagName).toBe('DD');
    });

    it('drops unsafe title links and passes link props', () => {
      const { rerender } = render(<CardHeader title="Bad" href="javascript:alert(1)" />);
      expect(screen.getByText('Bad')).not.toHaveAttribute('href');
      rerender(<CardHeader title="Good" href="/x" linkProps={{ target: '_blank' }} />);
      expect(screen.getByRole('link', { name: 'Good' })).toHaveAttribute('target', '_blank');
    });

    it('lets an interactive plain card wash on hover via its class', () => {
      render(<Card variant="plain" interactive data-testid="c" />);
      expect(screen.getByTestId('c')).toHaveClass('ds-card--plain', 'ds-card--interactive');
    });
  });
});
