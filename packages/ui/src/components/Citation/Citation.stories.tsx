import type { Meta, StoryObj } from '@storybook/react';
import { Citation, SourceCard, SourceList } from './Citation';

const meta = {
  title: 'Components/AI/Citation',
  component: Citation,
  tags: ['autodocs'],
  args: { index: 1, title: 'Acme Q3 2026 results', href: 'https://example.com/acme-q3' },
} satisfies Meta<typeof Citation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {
  render: (args) => (
    <p style={{ maxWidth: 'var(--ds-size-panel-xl)', fontSize: 'var(--ds-font-size-sm)', lineHeight: 'var(--ds-font-line-height-normal)' }}>
      Revenue grew 12% on the quarter
      <Citation {...args} />, driven by the enterprise plan
      <Citation index={2} title="Acme investor letter" href="https://investors.example.org/letter" />.
    </p>
  ),
};

export const Sources: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--ds-size-panel-2xl)' }}>
      <SourceList>
        <SourceCard index={1} title="Acme Q3 2026 results" href="https://example.com/acme-q3" snippet="Revenue rose 12% to $48M, with enterprise up 30%." />
        <SourceCard index={2} title="Acme investor letter" href="https://investors.example.org/letter" snippet="We expect the enterprise plan to keep leading growth." />
        <SourceCard index={3} title="Market overview" href="https://news.example.net/market" />
      </SourceList>
    </div>
  ),
};

export const SourcesList: Story = {
  render: () => (
    <div style={{ maxWidth: 'var(--ds-size-panel-md)' }}>
      <SourceList variant="list">
        <SourceCard size="sm" index={1} title="Acme Q3 2026 results" href="https://example.com/acme-q3" />
        <SourceCard size="sm" index={2} title="Acme investor letter" href="https://investors.example.org/letter" />
      </SourceList>
    </div>
  ),
};
