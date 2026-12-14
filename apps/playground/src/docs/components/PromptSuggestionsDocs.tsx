import { PromptSuggestions, type PromptSuggestion } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const full = { width: '100%' } as const;

const STARTERS: PromptSuggestion[] = [
  { label: 'Summarise this week', description: 'Meetings, decisions and open threads', icon: 'calendar' },
  { label: 'Draft a status update', description: 'From the project board and recent docs', icon: 'pen' },
  { label: 'Find a document', description: 'Search files, notes and messages', icon: 'search' },
  { label: 'Analyse a spreadsheet', description: 'Upload a CSV and ask questions about it', icon: 'chart-2' },
];

const FOLLOW_UPS: PromptSuggestion[] = [
  { label: 'Make it shorter' },
  { label: 'Add a table', icon: 'list' },
  { label: 'Explain like I’m new', icon: 'lightbulb' },
];

function Picked() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div style={{ ...full, display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-2)' }}>
      <PromptSuggestions items={FOLLOW_UPS} onSelect={(item) => setPicked(item.prompt ?? item.label)} />
      <p style={{ margin: 0, color: 'var(--ds-color-text-muted)', fontSize: 'var(--ds-font-size-xs)' }} aria-live="polite">
        {picked ? `Would send: “${picked}”` : 'Pick a suggestion.'}
      </p>
    </div>
  );
}

export function PromptSuggestionsDocs() {
  return (
    <DocSection
      id="prompt-suggestions"
      title="PromptSuggestions"
      description="Suggested prompts. Cards with a description start an empty chat; a row of chips offers follow-ups under a reply. Each suggestion is a button that sends its prompt or puts it in the composer."
    >
      <CodeBlock label="PromptSuggestions import" code={`import { PromptSuggestions } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Starter cards"
          code={`<PromptSuggestions
  variant="card"
  label="Try asking"
  showLabel
  items={[
    { label: 'Summarise this week', description: 'Meetings, decisions and open threads', icon: 'calendar' },
    { label: 'Draft a status update', description: 'From the project board and recent docs', icon: 'pen' },
  ]}
  onSelect={(item) => send(item.prompt ?? item.label)}
/>`}
        >
          <div style={full}>
            <PromptSuggestions variant="card" label="Try asking" showLabel items={STARTERS} />
          </div>
        </Example>

        <Example
          title="Follow-up chips"
          code={`<PromptSuggestions
  items={[{ label: 'Make it shorter' }, { label: 'Add a table', icon: 'list' }]}
  onSelect={(item) => send(item.prompt ?? item.label)}
/>`}
        >
          <Picked />
        </Example>

        <Example title="Small and disabled" code={`<PromptSuggestions size="sm" items={items} />
<PromptSuggestions size="sm" items={items} disabled />`}>
          <div style={{ ...full, display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-3)' }}>
            <PromptSuggestions size="sm" items={FOLLOW_UPS} />
            <PromptSuggestions size="sm" items={FOLLOW_UPS} disabled />
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="PromptSuggestions props (plus native attributes of the group <div>)"
          rows={[
            { name: 'items', type: 'PromptSuggestion[]', description: '{ id?, label, description?, icon?, prompt? }. label is the visible text and the button name; prompt is the full text to send when it differs.' },
            { name: 'onSelect', type: '(item) => void', description: 'Called with the chosen suggestion.' },
            { name: 'label', type: 'string', default: "'Suggested prompts'", description: 'Name of the group.' },
            { name: 'showLabel', type: 'boolean', default: 'false', description: 'Shows the label as a small caption above the suggestions.' },
            { name: 'variant', type: "'chip' | 'card'", default: "'chip'", description: 'chip: rounded buttons that wrap. card: tiles in a responsive grid with an AI-tinted icon and description.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Chip height 26 or 32; card padding 12 or 16.' },
            { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every suggestion, e.g. while a reply is generating.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Cards for an empty chat (two to four); chips for follow-ups under the latest reply (up to four).',
            'Write labels as the prompt itself, short and specific. Put longer text in prompt.',
            'For a removable value (a filter or recipient) use Pill instead; these only send a prompt.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'A named group (role="group") holding a list of native buttons; each button is named by its label.',
            'Tab moves between suggestions; Enter or Space picks one. Disabled suggestions leave the Tab order.',
            'Icons are decorative. Chips are at least 26px tall; hover changes fill and shadow only.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
