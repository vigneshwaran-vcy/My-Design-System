import { ButtonIcon, MessageActions, type MessageFeedback } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

function Feedback() {
  const [feedback, setFeedback] = useState<MessageFeedback>(null);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-3)' }}>
      <MessageActions copyText="Thursday at 14:00 works." onRegenerate={() => {}} feedback={feedback} onFeedbackChange={setFeedback} />
      <span style={{ color: 'var(--ds-color-text-muted)', fontSize: 'var(--ds-font-size-xs)' }}>Feedback: {feedback ?? 'none'}</span>
    </div>
  );
}

export function MessageActionsDocs() {
  return (
    <DocSection
      id="message-actions"
      title="MessageActions"
      description="The row of quiet icon actions under a chat message: copy, regenerate, edit, thumbs up and down, plus your own. It is a toolbar with one Tab stop; arrow keys move between the buttons."
    >
      <CodeBlock label="MessageActions import" code={`import { MessageActions } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Assistant reply"
          code={`const [feedback, setFeedback] = useState<MessageFeedback>(null);

<MessageActions
  copyText={reply.text}
  onRegenerate={() => regenerate(reply.id)}
  feedback={feedback}
  onFeedbackChange={setFeedback}
/>`}
        >
          <Feedback />
        </Example>

        <Example title="User message" code={`<MessageActions copyText={message.text} onEdit={() => edit(message.id)} />`}>
          <MessageActions copyText="Find me a slot with Sam." onEdit={() => {}} />
        </Example>

        <Example
          title="Framed, with an extra action"
          code={`<MessageActions variant="framed" copyText={text} onFeedbackChange={rate}>
  <ButtonIcon icon="share" label="Share" variant="bare" size="sm" onClick={share} />
</MessageActions>`}
        >
          <MessageActions variant="framed" copyText="Text" onFeedbackChange={() => {}}>
            <ButtonIcon icon="share" label="Share" variant="bare" size="sm" />
          </MessageActions>
        </Example>

        <Example title="Medium size" code={`<MessageActions size="md" copyText={text} onRegenerate={retry} />`}>
          <MessageActions size="md" copyText="Text" onRegenerate={() => {}} />
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="MessageActions props (plus native attributes of the toolbar <div>)"
          rows={[
            { name: 'copyText', type: 'string', description: 'Adds Copy: writes the text to the clipboard and shows "Copied" for a moment.' },
            { name: 'onCopy', type: '() => void', description: 'Called after copying, or instead of the clipboard write when copyText is not set.' },
            { name: 'onRegenerate', type: '() => void', description: 'Adds Regenerate.' },
            { name: 'onEdit', type: '() => void', description: 'Adds Edit (for user messages).' },
            { name: 'feedback', type: "'up' | 'down' | null", description: 'Controlled thumbs state. Use defaultFeedback for uncontrolled.' },
            { name: 'onFeedbackChange', type: '(value) => void', description: 'Adds the thumbs up and down toggles. Pressing the active one again clears it (null).' },
            { name: 'feedbackThanks', type: 'string', default: "'Thanks for your feedback'", description: 'Announced after feedback.' },
            { name: 'children', type: 'ReactNode', description: 'Extra ButtonIcons (variant="bare"), placed after the built-in actions.' },
            { name: 'label', type: 'string', default: "'Message actions'", description: 'Accessible name of the toolbar.' },
            { name: 'copyLabel · copiedLabel · regenerateLabel · editLabel · goodLabel · badLabel', type: 'string', description: 'Button names, for translation.' },
            { name: 'size', type: "'sm' | 'md'", default: "'sm'", description: 'ButtonIcon size: 26 or 32.' },
            { name: 'variant', type: "'bare' | 'framed'", default: "'bare'", description: 'framed adds a small surface strip with a ring edge, for actions floating over content.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Pass it to ChatMessage actions. Assistant replies get copy, regenerate and feedback; user messages get copy and edit.',
            'Keep the row short: four or five actions. Put rarer ones (report, share to…) in a Menu behind a "More" ButtonIcon.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'role="toolbar" with a name; one Tab stop, then Left/Right arrows (wrapping), Home and End.',
            'Every button is icon-only with a required label; the thumbs are toggle buttons with aria-pressed.',
            '"Copied to clipboard" and the feedback thanks are announced in a polite status region; the Copy button is renamed "Copied" while its icon shows a check.',
            'Buttons are 26px (sm) or 32px (md), above the 24px target size.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
