import { Reasoning } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const column = { display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-4)', width: '100%' } as const;
const THOUGHT =
  'The user wants a 30-minute slot this week. Sam is busy Monday to Wednesday afternoons; both calendars are free on Thursday 14:00–15:00, so that is the earliest match.';

export function ReasoningDocs() {
  return (
    <DocSection
      id="reasoning"
      title="Reasoning"
      description="A collapsible disclosure for a model's thinking. While it works the label reads Thinking… in the AI gradient beside a turning AI ring; when it finishes it reads Thought for 4s and opens to show the reasoning."
    >
      <CodeBlock label="Reasoning import" code={`import { Reasoning } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Thinking, then done"
          code={`<Reasoning status="thinking">{partialThoughts}</Reasoning>
<Reasoning duration={4}>{thoughts}</Reasoning>`}
        >
          <div style={column}>
            <Reasoning status="thinking">{THOUGHT}</Reasoning>
            <Reasoning duration={4}>{THOUGHT}</Reasoning>
          </div>
        </Example>

        <Example title="Open and framed" code={`<Reasoning duration={12} variant="framed" defaultOpen>{thoughts}</Reasoning>`}>
          <div style={column}>
            <Reasoning duration={12} variant="framed" defaultOpen>
              {THOUGHT}
            </Reasoning>
          </div>
        </Example>

        <Example
          title="Label only and small"
          code={`<Reasoning status="thinking" title="Searching 12 sources…" />
<Reasoning size="sm" duration={75}>{thoughts}</Reasoning>`}
        >
          <div style={column}>
            <Reasoning status="thinking" title="Searching 12 sources…" />
            <Reasoning size="sm" duration={75}>
              {THOUGHT}
            </Reasoning>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Reasoning props (plus native attributes of the outer <div>)"
          rows={[
            { name: 'status', type: "'thinking' | 'done'", default: "'done'", description: 'thinking: AI ring and shimmering "Thinking…". done: lightbulb and "Thought for {duration}".' },
            { name: 'duration', type: 'number', description: 'Seconds spent; formatted as 4s or 1m 15s.' },
            { name: 'title', type: 'ReactNode', description: 'Replaces the label, e.g. "Searching 12 sources…".' },
            { name: 'children', type: 'ReactNode', description: 'The reasoning. Without children the trigger is a plain label, not a button.' },
            { name: 'open · defaultOpen · onOpenChange', type: 'boolean · boolean · (open) => void', default: 'defaultOpen false', description: 'Controlled or uncontrolled open state.' },
            { name: 'variant', type: "'plain' | 'framed'", default: "'plain'", description: 'plain: a quiet line with the panel behind a 2px rule. framed: a subtle tinted block.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Trigger text 12 or 14px.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Pass it to ChatMessage reasoning, above the answer. Keep it closed by default; the answer is what matters.',
            'Use AgentSteps instead when the work is a list of tool calls with inputs and outputs.',
            'The AI gradient text and conic ring are only for AI work in progress.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Disclosure pattern: a native button with aria-expanded and aria-controls; Enter and Space toggle it.',
            'The status is in the words ("Thinking…", "Thought for 4s"), not only in the animation or colour.',
            'Ring and shimmer stop under prefers-reduced-motion; in forced-colors mode the label falls back to system text.',
            'Gradient text uses aiText, whose stops are all 4.5:1 or better on the surface in both themes.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
