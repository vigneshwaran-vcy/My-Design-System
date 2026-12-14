import type { Meta, StoryObj } from '@storybook/react';
import { StatusIcon } from './StatusIcon';

const meta = {
  title: 'Components/StatusIcon',
  component: StatusIcon,
  tags: ['autodocs'],
  args: { variant: 'info', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'info', 'success', 'warn', 'danger'] },
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg'] },
  },
} satisfies Meta<typeof StatusIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: 'flex', gap: 'var(--ds-space-3)', alignItems: 'center' } as const;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div style={row}>
      {(['neutral', 'info', 'success', 'warn', 'danger'] as const).map((variant) => (
        <StatusIcon key={variant} {...args} variant={variant} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={row}>
      <StatusIcon {...args} size="xs" />
      <StatusIcon {...args} size="sm" />
      <StatusIcon {...args} size="md" />
      <StatusIcon {...args} size="lg" />
    </div>
  ),
};
