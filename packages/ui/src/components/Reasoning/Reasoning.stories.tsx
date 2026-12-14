import type { Meta, StoryObj } from '@storybook/react';
import { Reasoning } from './Reasoning';

const meta = {
  title: 'Components/AI/Reasoning',
  component: Reasoning,
  tags: ['autodocs'],
  args: {
    status: 'done',
    duration: 4,
    variant: 'plain',
    size: 'md',
    children: 'The user wants a 30-minute slot this week. Both calendars are free on Thursday 14:00–15:00, so that is the earliest match.',
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['thinking', 'done'] },
    variant: { control: 'inline-radio', options: ['plain', 'framed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof Reasoning>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Done: Story = {};
export const Thinking: Story = { args: { status: 'thinking' } };
export const Open: Story = { args: { defaultOpen: true } };
export const Framed: Story = { args: { variant: 'framed', defaultOpen: true } };
export const LabelOnly: Story = { args: { status: 'thinking', title: 'Searching 12 sources…', children: undefined } };
