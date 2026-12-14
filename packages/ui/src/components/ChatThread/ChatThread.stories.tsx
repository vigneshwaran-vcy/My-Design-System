import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';
import { ChatMessage } from '../ChatMessage';
import { PromptSuggestions } from '../PromptSuggestions';
import { ChatThread } from './ChatThread';

const meta = {
  title: 'Components/AI/ChatThread',
  component: ChatThread,
  tags: ['autodocs'],
  args: { label: 'Conversation', variant: 'plain', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'framed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
  decorators: [(Story) => <div style={{ height: 'calc(var(--ds-size-panel-md) + var(--ds-space-16))' }}><Story /></div>],
} satisfies Meta<typeof ChatThread>;

export default meta;
type Story = StoryObj<typeof meta>;

const history = Array.from({ length: 6 }, (_, i) => [
  <ChatMessage key={`u${i}`} from="user">Question {i + 1}: what changed in the Q3 numbers?</ChatMessage>,
  <ChatMessage key={`a${i}`}>Revenue rose 12% on the quarter, led by the enterprise plan. Churn held at 2%.</ChatMessage>,
]).flat();

export const Playground: Story = { args: { children: history } };
export const Framed: Story = { args: { variant: 'framed', children: history } };

export const Empty: Story = {
  args: {
    children: [],
    empty: <PromptSuggestions variant="card" items={[{ label: 'Summarise my inbox', icon: 'letter' }, { label: 'Plan my week', icon: 'calendar' }]} />,
  },
};

const REPLY = 'Streaming text arrives a few words at a time; the log follows it while you are at the bottom.';
export const Streaming: Story = {
  render: (args) => {
    const [text, setText] = useState('');
    useEffect(() => {
      const words = REPLY.split(' ');
      let i = 0;
      const t = setInterval(() => {
        i += 1;
        setText(words.slice(0, i).join(' '));
        if (i >= words.length) clearInterval(t);
      }, 150);
      return () => clearInterval(t);
    }, []);
    const done = text === REPLY;
    return (
      <ChatThread {...args} busy={!done}>
        {history}
        <ChatMessage status={done ? 'complete' : 'streaming'}>{text}</ChatMessage>
      </ChatThread>
    );
  },
};
