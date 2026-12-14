import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ApprovalRequest, type ApprovalStatus } from './ApprovalRequest';

function Controlled() {
  const [status, setStatus] = useState<ApprovalStatus>('pending');
  return (
    <ApprovalRequest
      title="Send this email?"
      description="Atlas wants to send the draft to 3 people."
      tool="gmail.send"
      details='{"to":["a@example.com"]}'
      status={status}
      onApprove={() => setStatus('approved')}
      onDeny={() => setStatus('denied')}
    />
  );
}

describe('ApprovalRequest', () => {
  it('is a region named by its title and described by its description', () => {
    render(<Controlled />);
    const region = screen.getByRole('region', { name: 'Send this email?' });
    expect(region).toHaveAccessibleDescription('Atlas wants to send the draft to 3 people.');
    expect(screen.getByRole('heading', { level: 3, name: 'Send this email?' })).toBeInTheDocument();
    expect(screen.getByText('gmail.send').tagName).toBe('CODE');
  });

  it('puts Deny before Approve and calls the handlers', async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn();
    const onDeny = vi.fn();
    render(<ApprovalRequest title="Run it?" onApprove={onApprove} onDeny={onDeny} />);
    const [deny, approve] = screen.getAllByRole('button');
    expect(deny).toHaveTextContent('Deny');
    expect(approve).toHaveTextContent('Approve');
    await user.click(approve);
    await user.click(deny);
    expect(onApprove).toHaveBeenCalledOnce();
    expect(onDeny).toHaveBeenCalledOnce();
  });

  it('replaces the buttons with a focused result after a keyboard decision', async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.tab(); // the details code block
    await user.tab(); // Deny
    await user.tab(); // Approve
    expect(screen.getByRole('button', { name: 'Approve' })).toHaveFocus();
    await user.keyboard('{Enter}');
    const result = screen.getByRole('status');
    expect(result).toHaveTextContent('Approved');
    expect(result).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('does not steal focus when rendered already decided', () => {
    render(<ApprovalRequest title="Done" status="denied" />);
    expect(screen.getByRole('status')).toHaveTextContent('Denied');
    expect(screen.getByRole('status')).not.toHaveFocus();
  });

  it('honours headingLevel', () => {
    render(<ApprovalRequest title="T" headingLevel={4} />);
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
  });
});
