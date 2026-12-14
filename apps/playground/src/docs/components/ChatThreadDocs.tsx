import { ChatMessage, ChatThread, PromptSuggestions } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const box = { width: '100%', height: 'calc(var(--ds-size-panel-sm) + var(--ds-space-8))' } as const;

const history = Array.from({ length: 4 }, (_, i) => [
  <ChatMessage key={`u${i}`} from="user">Question {i + 1}: what changed in the Q3 numbers?</ChatMessage>,
  <ChatMessage key={`a${i}`} name="Atlas">Revenue rose 12% on the quarter, led by the enterprise plan. Churn held at 2%.</ChatMessage>,
]).flat();

export function ChatThreadDocs() {
  return (
    <DocSection
      id="chat-thread"
      title="ChatThread"
      description="The scrolling list of messages in a conversation. It keeps the newest message in view while the reader is at the bottom, pauses when they scroll up, and offers Jump to latest when something new arrives. It is a log live region, so finished replies are announced."
    >
      <CodeBlock label="ChatThread import" code={`import { ChatThread } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Plain"
          code={`<div style={{ height: 320 }}>
  <ChatThread label="Chat with Atlas" busy={generating}>
    {messages.map((m) => <ChatMessage key={m.id} from={m.from}>{m.text}</ChatMessage>)}
  </ChatThread>
</div>`}
        >
          <div style={box}>
            <ChatThread label="Chat with Atlas">{history}</ChatThread>
          </div>
        </Example>

        <Example title="Framed" code={`<ChatThread variant="framed" size="sm">{messages}</ChatThread>`}>
          <div style={box}>
            <ChatThread variant="framed" size="sm">{history}</ChatThread>
          </div>
        </Example>

        <Example
          title="Empty"
          code={`<ChatThread empty={<PromptSuggestions variant="card" items={starters} onSelect={send} />}>
  {[]}
</ChatThread>`}
        >
          <div style={box}>
            <ChatThread
              empty={
                <PromptSuggestions
                  variant="card"
                  size="sm"
                  items={[
                    { label: 'Summarise my inbox', icon: 'letter' },
                    { label: 'Plan my week', icon: 'calendar' },
                  ]}
                />
              }
            >
              {[]}
            </ChatThread>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="ChatThread props (plus native attributes of the outer <div>)"
          rows={[
            { name: 'label', type: 'string', default: "'Conversation'", description: 'Accessible name of the log.' },
            { name: 'busy', type: 'boolean', default: 'false', description: 'A reply is being generated: sets aria-busy so the reply is read once it is complete, and announces busyLabel.' },
            { name: 'busyLabel', type: 'string', default: "'Assistant is writing a reply'", description: 'Announced politely when busy turns on.' },
            { name: 'autoScroll', type: 'boolean', default: 'true', description: 'Follow new content while the reader is at the bottom.' },
            { name: 'jumpLabel', type: 'string', default: "'Jump to latest'", description: 'Text of the button shown when new content arrives while scrolled up.' },
            { name: 'empty', type: 'ReactNode', description: 'Shown when there are no messages, e.g. starter PromptSuggestions.' },
            { name: 'variant', type: "'plain' | 'framed'", default: "'plain'", description: 'framed puts the log on an inset surface inside the tinted frame.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Gap between messages: 16 or 24.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Give the thread a height (or flex: 1 in a column layout); it fills it and scrolls.',
            'Set busy for the whole time a reply is pending or streaming, and clear it when the reply is complete.',
            'Put the ChatInput below the thread, outside it, so the composer never scrolls away.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'role="log" with a name: new messages are announced politely without moving focus.',
            'aria-busy while streaming keeps screen readers from reading every token; the finished reply is read once.',
            'The log is focusable (tabIndex 0) so keyboard users can scroll the history, with a visible focus ring.',
            'Jump to latest is a real button with text. Smooth scrolling turns off under prefers-reduced-motion.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
