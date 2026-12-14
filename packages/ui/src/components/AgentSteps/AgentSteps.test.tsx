import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AgentStep, AgentSteps } from './AgentSteps';

describe('AgentSteps', () => {
  it('is a named ordered list of steps', () => {
    render(
      <AgentSteps label="Agent run">
        <AgentStep title="Plan" status="done" />
        <AgentStep title="Search" status="running" />
      </AgentSteps>,
    );
    const list = screen.getByRole('list', { name: 'Agent run' });
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
  });

  it('speaks each step status as text, not colour alone', () => {
    render(
      <AgentSteps>
        <AgentStep title="Plan" status="done" />
        <AgentStep title="Fetch" status="error" />
      </AgentSteps>,
    );
    const [plan, fetch] = screen.getAllByRole('listitem');
    expect(plan).toHaveTextContent('Plan, Done');
    expect(fetch).toHaveTextContent('Fetch, Failed');
  });

  it('announces status changes politely', () => {
    const { rerender } = render(<AgentSteps><AgentStep title="Search the web" status="pending" /></AgentSteps>);
    expect(screen.getByRole('status')).toHaveTextContent('');
    rerender(<AgentSteps><AgentStep title="Search the web" status="running" /></AgentSteps>);
    expect(screen.getByRole('status')).toHaveTextContent('Search the web: Running');
    rerender(<AgentSteps><AgentStep title="Search the web" status="done" /></AgentSteps>);
    expect(screen.getByRole('status')).toHaveTextContent('Search the web: Done');
  });

  it('expands to show input and output from mouse and keyboard', async () => {
    const user = userEvent.setup();
    render(
      <AgentSteps>
        <AgentStep title="search_web" status="done" meta="1.2s" input='{"q":"weather"}' output="Sunny" />
      </AgentSteps>,
    );
    const trigger = screen.getByRole('button', { name: /search_web.*Done.*1.2s/ });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Sunny')).not.toBeVisible();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Input')).toBeVisible();
    expect(screen.getByText('Sunny').closest('pre')).toHaveAttribute('tabindex', '0');
    trigger.focus();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('is not a button when it has nothing to reveal', () => {
    render(<AgentSteps><AgentStep title="Plan" status="done" description="3 sub-tasks" /></AgentSteps>);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('3 sub-tasks')).toBeInTheDocument();
  });

  it('shows the AI ring only while running', () => {
    const { container, rerender } = render(<AgentSteps><AgentStep title="A" status="running" /></AgentSteps>);
    expect(container.querySelector('.ds-agent-steps__ring')).toBeInTheDocument();
    rerender(<AgentSteps><AgentStep title="A" status="done" /></AgentSteps>);
    expect(container.querySelector('.ds-agent-steps__ring')).toBeNull();
  });
});
