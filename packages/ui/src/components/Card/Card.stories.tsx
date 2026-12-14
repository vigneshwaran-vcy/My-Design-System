import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { ButtonIcon } from '../ButtonIcon';
import { Card, CardBody, CardDetails, CardFooter, CardHeader } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  tags: ['autodocs'],
  args: { variant: 'elevated', padding: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['elevated', 'outlined', 'filled', 'ai', 'plain'] },
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
  },
  render: (args) => (
    <Card {...args} style={{ maxWidth: 'calc(var(--ds-space-16) * 6)' }}>
      <CardHeader
        title="Team plan"
        description="Billed monthly. Cancel any time."
        action={<Button variant="secondary" size="sm">Edit</Button>}
      />
      <CardBody>Up to 10 seats, shared component libraries and Storybook hosting.</CardBody>
      <CardFooter>
        <Button variant="secondary">Cancel</Button>
        <Button>Upgrade</Button>
      </CardFooter>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Elevated: Story = {};
export const Outlined: Story = { args: { variant: 'outlined' } };
export const Filled: Story = { args: { variant: 'filled' } };
export const Ai: Story = { name: 'AI', args: { variant: 'ai' } };
export const Interactive: Story = { args: { interactive: true } };
export const Compact: Story = { args: { padding: 'sm' } };
export const Spacious: Story = { args: { padding: 'lg' } };

export const RecordRow: Story = {
  args: { variant: 'outlined', padding: 'sm', interactive: false },
  render: (args) => (
    <Card {...args} as="article">
      <CardHeader
        compact
        title="Acme Corporation"
        href="#acme"
        media={<Avatar name="Acme Corporation" size="sm" />}
        action={<ButtonIcon variant="bare" size="xs" icon="menu-dots" label="Acme Corporation actions" />}
      />
      <CardDetails items={[{ label: 'Owner', value: 'Ada Lovelace' }, { label: 'Stage', value: 'Negotiation' }]} />
    </Card>
  ),
};

export const PlainList: Story = {
  args: { variant: 'plain', padding: 'sm', interactive: true },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--ds-space-1)' }}>
      {['Grace Hopper', 'Alan Turing', 'Katherine Johnson'].map((name) => (
        <Card key={name} {...args}>
          <CardHeader compact title={name} href="#person" description="Customer since 2021" media={<Avatar name={name} size="sm" />} />
        </Card>
      ))}
    </div>
  ),
};
