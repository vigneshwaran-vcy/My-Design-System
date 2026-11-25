import { Alert, Button } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const stack = { display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-3)', width: '100%' } as const;

export function AlertDocs() {
  const [open, setOpen] = useState(true);

  return (
    <DocSection id="alert" eyebrow="Components" title="Alert" description="An inline message tied to a page or section: a status-tinted surface with a soft edge, the shared status icon, an optional title, message, action and dismiss button. Alert, Toast and Prompt share one message style; use a toast for transient feedback and a prompt when the user must answer.">
      <CodeBlock label="Alert import" code={`import { Alert } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Variants"
          code={`<Alert variant="info" title="New integration available">Connect Slack to get deploy notifications.</Alert>
<Alert variant="success" title="Invoice sent">Invoice #2041 was emailed to billing@acme.com.</Alert>
<Alert variant="warn" title="Approaching plan limit">You have used 92% of your monthly API quota.</Alert>
<Alert variant="danger" title="Payment failed">We could not charge the card ending in 4242.</Alert>
<Alert variant="neutral" title="Tip">Press ⌘K to search across projects.</Alert>`}
        >
          <div style={stack}>
            <Alert variant="info" title="New integration available">Connect Slack to get deploy notifications in a channel.</Alert>
            <Alert variant="success" title="Invoice sent">Invoice #2041 was emailed to billing@acme.com.</Alert>
            <Alert variant="warn" title="Approaching plan limit">You have used 92% of your monthly API quota.</Alert>
            <Alert variant="danger" title="Payment failed">We could not charge the card ending in 4242.</Alert>
            <Alert variant="neutral" title="Tip">Press ⌘K to search across projects.</Alert>
          </div>
        </Example>

        <Example title="Message only" code={`<Alert>Your workspace was moved to the EU region.</Alert>`}>
          <div style={stack}>
            <Alert>Your workspace was moved to the EU region.</Alert>
          </div>
        </Example>

        <Example
          title="With action"
          code={`<Alert variant="warn" title="Approaching plan limit" action={<Button variant="secondary" size="sm">Upgrade</Button>}>
  Upgrade to keep requests flowing after the quota is reached.
</Alert>`}
        >
          <div style={stack}>
            <Alert variant="warn" title="Approaching plan limit" action={<Button variant="secondary" size="sm">Upgrade</Button>}>
              Upgrade to keep requests flowing after the quota is reached.
            </Alert>
          </div>
        </Example>

        <Example
          title="Dismissible"
          code={`const [open, setOpen] = useState(true);
{open && (
  <Alert variant="success" title="Deploy complete" dismissible onDismiss={() => setOpen(false)}>
    v2.14.0 is live in production.
  </Alert>
)}`}
        >
          <div style={stack}>
            {open ? (
              <Alert variant="success" title="Deploy complete" dismissible onDismiss={() => setOpen(false)}>
                v2.14.0 is live in production.
              </Alert>
            ) : (
              <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Show alert again</Button>
            )}
          </div>
        </Example>

        <Example
          title="Banner — a full-width ribbon for the top of the product"
          code={`<Alert banner variant="info" title="New: saved views" action={<Button variant="secondary" size="sm">See what's new</Button>} dismissible>
  Pin your favourite filters to the sidebar.
</Alert>`}
        >
          <div className="doc-banner-frame">
            <Alert banner variant="warn" title="Scheduled maintenance" action={<Button variant="secondary" size="sm">Details</Button>} dismissible>
              Saturday 02:00 UTC, about 20 minutes.
            </Alert>
            <div className="doc-banner-frame__page">The app starts below the ribbon.</div>
          </div>
          <div className="doc-banner-frame">
            <Alert banner variant="info" title="New: saved views" dismissible>
              Pin your favourite filters to the sidebar.
            </Alert>
            <div className="doc-banner-frame__page">The app starts below the ribbon.</div>
          </div>
          <div className="doc-banner-frame">
            <Alert banner variant="danger" title="Payment failed" action={<Button variant="secondary" size="sm">Update card</Button>}>
              Your workspace becomes read-only on Friday.
            </Alert>
            <div className="doc-banner-frame__page">The app starts below the ribbon.</div>
          </div>
        </Example>

        <Example title="Without icon" code={`<Alert variant="neutral" icon={null}>A quiet note without an icon.</Alert>`}>
          <div style={stack}>
            <Alert variant="neutral" icon={null}>A quiet note without an icon.</Alert>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Alert props (plus native <div> attributes)"
          rows={[
            { name: 'variant', type: "'info' | 'success' | 'warn' | 'danger' | 'neutral'", default: "'info'", description: 'Intent. Sets the tint (bg-*-subtle; info uses bg-accent-subtle) and the icon colour.' },
            { name: 'title', type: 'ReactNode', description: 'Medium-weight heading above the message.' },
            { name: 'children', type: 'ReactNode', description: 'The message body.' },
            { name: 'banner', type: 'boolean', default: 'false', description: 'Ribbon style for the top of a product: full width, edge to edge, no radius, a bottom edge only, title and message on one line.' },
            { name: 'icon', type: 'ReactNode', description: 'Replaces the status icon. Leave it out for the shared status icon of the variant; null hides it; a custom node is drawn bare in the status colour.' },
            { name: 'dismissible', type: 'boolean', default: 'false', description: 'Shows a × button labelled "Dismiss".' },
            { name: 'onDismiss', type: '() => void', description: 'Called when the dismiss button is activated. The parent controls visibility.' },
            { name: 'action', type: 'ReactNode', description: 'Trailing slot, e.g. a secondary or ghost Button.' },
            { name: 'role', type: 'string', default: "'alert' | 'status'", description: 'Defaults to alert for danger/warn and status otherwise; override when needed.' },
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'danger and warn render role="alert" (assertive); info, success and neutral render role="status" (polite).',
            'Icons are aria-hidden; meaning is carried by the title and message, never by colour alone.',
            'The dismiss button is a native <button> with aria-label="Dismiss" and a visible focus ring.',
            'Keep an action inside the alert small (size="sm") so it does not compete with the primary page action.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
