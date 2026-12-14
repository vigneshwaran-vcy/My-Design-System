import type { Meta, StoryObj } from '@storybook/react';
import { AgentStep, AgentSteps } from './AgentSteps';

const meta = {
  title: 'Components/AI/AgentSteps',
  component: AgentSteps,
  tags: ['autodocs'],
  args: { label: 'Agent run', variant: 'plain', size: 'md' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['plain', 'framed'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof AgentSteps>;

export default meta;
type Story = StoryObj<typeof meta>;

const steps = (
  <>
    <AgentStep title="Plan the task" status="done" meta="0.4s" description="3 sub-tasks" />
    <AgentStep
      title="search_web"
      icon="global"
      status="done"
      meta="1.2s"
      input={'{\n  "query": "Q3 revenue Acme"\n}'}
      output="Found 8 results from 5 sites."
      defaultOpen
    />
    <AgentStep title="read_file" icon="document-text" status="error" meta="0.1s" output="Permission denied: finance/q3.xlsx" />
    <AgentStep title="Write summary" icon="pen" status="running" />
    <AgentStep title="Send to Slack" icon="letter" status="pending" />
  </>
);

export const Playground: Story = { args: { children: steps } };
export const Framed: Story = { args: { variant: 'framed', children: steps } };
export const Small: Story = { args: { size: 'sm', children: steps } };
