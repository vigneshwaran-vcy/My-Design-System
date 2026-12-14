import { ApprovalRequest, Button, type ApprovalStatus } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const ARGS = '{\n  "to": ["sam@example.com", "lee@example.com", "ana@example.com"],\n  "subject": "Re: Q3 review"\n}';

function Interactive() {
  const [status, setStatus] = useState<ApprovalStatus>('pending');
  const [approving, setApproving] = useState(false);
  const approve = () => {
    setApproving(true);
    window.setTimeout(() => {
      setApproving(false);
      setStatus('approved');
    }, 900);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--ds-space-3)', width: '100%' }}>
      <ApprovalRequest
        title="Send this email to 3 people?"
        description="Atlas drafted a reply to the Q3 review thread and wants to send it now."
        tool="gmail.send"
        details={ARGS}
        status={status}
        approving={approving}
        approvedText="Approved · email sent"
        onApprove={approve}
        onDeny={() => setStatus('denied')}
      />
      {status !== 'pending' && (
        <Button variant="secondary" size="sm" onClick={() => setStatus('pending')}>
          Reset
        </Button>
      )}
    </div>
  );
}

export function ApprovalRequestDocs() {
  return (
    <DocSection
      id="approval-request"
      title="ApprovalRequest"
      description="An agent asking a person before it acts: what it wants to do, which tool it will call with which arguments, and Deny or Approve. After a decision the buttons give way to a result line."
    >
      <CodeBlock label="ApprovalRequest import" code={`import { ApprovalRequest } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Approve or deny"
          code={`const [status, setStatus] = useState<ApprovalStatus>('pending');

<ApprovalRequest
  title="Send this email to 3 people?"
  description="Atlas drafted a reply to the Q3 review thread and wants to send it now."
  tool="gmail.send"
  details={JSON.stringify(args, null, 2)}
  status={status}
  approving={sending}
  onApprove={() => run().then(() => setStatus('approved'))}
  onDeny={() => setStatus('denied')}
/>`}
        >
          <Interactive />
        </Example>

        <Example
          title="Decided"
          code={`<ApprovalRequest title="Delete 14 draft invoices?" status="approved" approvedText="Approved · 14 drafts deleted" />
<ApprovalRequest title="Share the folder with finance@?" status="denied" />`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-3)', width: '100%' }}>
            <ApprovalRequest title="Delete 14 draft invoices?" status="approved" approvedText="Approved · 14 drafts deleted" />
            <ApprovalRequest title="Share the folder with finance@?" status="denied" />
          </div>
        </Example>

        <Example
          title="Outlined and small"
          code={`<ApprovalRequest variant="outlined" size="sm" title="Run the database migration?" tool="db.migrate" />`}
        >
          <div style={{ width: '100%' }}>
            <ApprovalRequest variant="outlined" size="sm" title="Run the database migration?" description="Adds 2 columns to the orders table." tool="db.migrate" />
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="ApprovalRequest props (plus native attributes of the <section>)"
          rows={[
            { name: 'title', type: 'ReactNode', description: 'The question, phrased so Approve answers it ("Send this email to 3 people?").' },
            { name: 'description', type: 'ReactNode', description: 'What will happen and why it needs a person.' },
            { name: 'tool', type: 'string', description: 'The tool or action name, shown as code.' },
            { name: 'details', type: 'ReactNode', description: 'Arguments or a preview. Strings render in a scrollable code block.' },
            { name: 'status', type: "'pending' | 'approved' | 'denied'", default: "'pending'", description: 'pending shows the buttons; the others show the result line.' },
            { name: 'onApprove · onDeny', type: '() => void', description: 'Decision handlers. Update status when the decision is recorded.' },
            { name: 'approving', type: 'boolean', default: 'false', description: 'Spinner on Approve (and Deny disabled) while the action starts.' },
            { name: 'approveLabel · denyLabel', type: 'string', default: "'Approve' · 'Deny'", description: 'Button text.' },
            { name: 'approvedText · deniedText', type: 'ReactNode', default: "'Approved' · 'Denied'", description: 'Result line after a decision.' },
            { name: 'icon', type: 'IconName | ReactNode', default: "'shield-warning'", description: 'Icon in the header tile.' },
            { name: 'headingLevel', type: '2 | 3 | 4 | 5 | 6', default: '3', description: 'Heading level of the title.' },
            { name: 'variant', type: "'ai' | 'outlined'", default: "'ai'", description: 'ai: surface with the 1px AI-gradient edge. outlined: neutral ring.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Padding 12 or 16; buttons 26 or 32.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Ask before anything that sends, spends, deletes, shares or cannot be undone. Show the exact arguments.',
            'Approve is the Primary action and Deny is Secondary, in that order: Deny then Approve. For destructive actions pass approveLabel="Delete" and keep the wording specific.',
            'Place it in the assistant\'s ChatMessage or after the waiting step in AgentSteps.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'A <section> region named by its heading and described by its description; the heading level is configurable.',
            'Deny and Approve are native buttons in reading order. While approving, Approve keeps focus and reports aria-busy.',
            'After a decision made with these buttons, focus moves to the result line, which is also a polite status, so keyboard users are not dropped to the page.',
            'The result shows an icon and a word ("Approved", "Denied"), never colour alone.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
