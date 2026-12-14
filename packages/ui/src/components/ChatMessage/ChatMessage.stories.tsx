import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from '../Avatar';
import { MessageActions } from '../MessageActions';
import { Reasoning } from '../Reasoning';
import { ChatMessage } from './ChatMessage';

const meta = {
  title: 'Components/AI/ChatMessage',
  component: ChatMessage,
  tags: ['autodocs'],
  args: { from: 'assistant', name: 'Atlas', timestamp: '10:24', status: 'complete', size: 'md', children: 'Your next free slot is Thursday at 14:00. Want me to book it?' },
  argTypes: {
    from: { control: 'inline-radio', options: ['user', 'assistant', 'system'] },
    status: { control: 'inline-radio', options: ['pending', 'streaming', 'complete', 'error'] },
    variant: { control: 'inline-radio', options: [undefined, 'bubble', 'plain'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof ChatMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Conversation: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-6)', maxWidth: 'var(--ds-size-panel-2xl)' }}>
      <ChatMessage from="user" avatar={<Avatar name="Maya Chen" size="sm" />}>Find me a 30-minute slot with Sam this week.</ChatMessage>
      <ChatMessage
        {...args}
        reasoning={<Reasoning duration={4}>Checked both calendars for Mon–Fri, 09:00–17:00.</Reasoning>}
        actions={<MessageActions copyText={String(args.children)} onRegenerate={() => {}} onFeedbackChange={() => {}} />}
      />
    </div>
  ),
};

export const Pending: Story = { args: { status: 'pending', children: undefined } };
export const Streaming: Story = { args: { status: 'streaming', children: 'Your next free slot is Thurs' } };
export const Error: Story = { args: { status: 'error', error: 'The connection dropped. Try again.', children: undefined } };
export const System: Story = { args: { from: 'system', children: 'Atlas joined the conversation.' } };
export const Small: Story = { args: { size: 'sm' } };
