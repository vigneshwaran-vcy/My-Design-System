import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ApprovalRequest, type ApprovalStatus } from './ApprovalRequest';

const meta = {
  title: 'Components/AI/ApprovalRequest',
  component: ApprovalRequest,
  tags: ['autodocs'],
  args: {
    title: 'Send this email to 3 people?',
    description: 'Atlas drafted a reply to the Q3 review thread and wants to send it now.',
    tool: 'gmail.send',
    details: '{\n  "to": ["sam@example.com", "lee@example.com", "ana@example.com"],\n  "subject": "Re: Q3 review"\n}',
    status: 'pending',
    variant: 'ai',
    size: 'md',
  },
  argTypes: {
    status: { control: 'inline-radio', options: ['pending', 'approved', 'denied'] },
    variant: { control: 'inline-radio', options: ['ai', 'outlined'] },
    size: { control: 'inline-radio', options: ['sm', 'md'] },
  },
} satisfies Meta<typeof ApprovalRequest>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {};
export const Interactive: Story = {
  render: (args) => {
    const [status, setStatus] = useState<ApprovalStatus>('pending');
    return <ApprovalRequest {...args} status={status} onApprove={() => setStatus('approved')} onDeny={() => setStatus('denied')} />;
  },
};
export const Approved: Story = { args: { status: 'approved', approvedText: 'Approved · email sent' } };
export const Denied: Story = { args: { status: 'denied' } };
export const Outlined: Story = { args: { variant: 'outlined' } };
export const Small: Story = { args: { size: 'sm', details: undefined } };
export const Approving: Story = { args: { approving: true } };
