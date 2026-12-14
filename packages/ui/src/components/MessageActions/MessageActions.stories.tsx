import type { Meta, StoryObj } from '@storybook/react';
import { ButtonIcon } from '../ButtonIcon';
import { MessageActions } from './MessageActions';

const meta = {
  title: 'Components/AI/MessageActions',
  component: MessageActions,
  tags: ['autodocs'],
  args: { copyText: 'The answer text', onRegenerate: () => {}, onFeedbackChange: () => {}, size: 'sm', variant: 'bare' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md'] },
    variant: { control: 'inline-radio', options: ['bare', 'framed'] },
    feedback: { control: 'inline-radio', options: [undefined, null, 'up', 'down'] },
  },
} satisfies Meta<typeof MessageActions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Assistant: Story = {};
export const User: Story = { args: { onRegenerate: undefined, onFeedbackChange: undefined, onEdit: () => {} } };
export const Framed: Story = { args: { variant: 'framed' } };
export const WithExtras: Story = {
  args: { children: <ButtonIcon icon="share" label="Share" variant="bare" size="sm" /> },
};
