import type { Meta, StoryObj } from '@storybook/react';
import { PromptSuggestions } from './PromptSuggestions';

const meta = {
  title: 'Components/AI/PromptSuggestions',
  component: PromptSuggestions,
  tags: ['autodocs'],
  args: {
    variant: 'chip',
    size: 'md',
    items: [
      { label: 'Make it shorter' },
      { label: 'Add a table', icon: 'list' },
      { label: 'Explain like I’m new', icon: 'lightbulb' },
    ],
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['chip', 'card'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof PromptSuggestions>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Chips: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const Cards: Story = {
  args: {
    variant: 'card',
    label: 'Try asking',
    showLabel: true,
    items: [
      { label: 'Summarise this week', description: 'Meetings, decisions and open threads', icon: 'calendar' },
      { label: 'Draft a status update', description: 'From the project board and recent docs', icon: 'pen' },
      { label: 'Find a document', description: 'Search files, notes and messages', icon: 'search' },
      { label: 'Analyse a spreadsheet', description: 'Upload a CSV and ask questions', icon: 'chart-2' },
    ],
  },
};
export const Disabled: Story = { args: { disabled: true } };
