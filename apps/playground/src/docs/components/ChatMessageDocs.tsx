import { Avatar, ChatMessage, MessageActions, Reasoning, SourceCard, SourceList } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const column = { display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-6)', width: '100%' } as const;

export function ChatMessageDocs() {
  return (
    <DocSection
      id="chat-message"
      title="ChatMessage"
      description="One message in a conversation with an assistant. User messages sit on the right in a tinted bubble; assistant replies sit on the left as text on the page beside the AI mark. Slots hold the reasoning disclosure, sources and the action row."
    >
      <CodeBlock label="ChatMessage import" code={`import { ChatMessage } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="User and assistant"
          code={`<ChatMessage from="user" avatar={<Avatar name="Maya Chen" size="sm" />}>
  Find me a 30-minute slot with Sam this week.
</ChatMessage>
<ChatMessage name="Atlas" timestamp="10:24" dateTime="2026-12-14T10:24">
  Thursday at 14:00 works for both of you. Want me to book it?
</ChatMessage>`}
        >
          <div style={column}>
            <ChatMessage from="user" avatar={<Avatar name="Maya Chen" size="sm" />}>
              Find me a 30-minute slot with Sam this week.
            </ChatMessage>
            <ChatMessage name="Atlas" timestamp="10:24" dateTime="2026-12-14T10:24">
              Thursday at 14:00 works for both of you. Want me to book it?
            </ChatMessage>
          </div>
        </Example>

        <Example
          title="With reasoning, sources and actions"
          code={`<ChatMessage
  name="Atlas"
  reasoning={<Reasoning duration={6}>Read the Q3 report and the investor letter…</Reasoning>}
  footer={
    <SourceList>
      <SourceCard index={1} title="Acme Q3 2026 results" href="https://example.com/q3" />
      <SourceCard index={2} title="Investor letter" href="https://example.org/letter" />
    </SourceList>
  }
  actions={<MessageActions copyText={answer} onRegenerate={retry} onFeedbackChange={rate} />}
>
  Revenue grew 12% on the quarter, led by the enterprise plan.
</ChatMessage>`}
        >
          <div style={column}>
            <ChatMessage
              name="Atlas"
              reasoning={<Reasoning duration={6}>Read the Q3 report and the investor letter, then compared enterprise and self-serve growth.</Reasoning>}
              footer={
                <SourceList>
                  <SourceCard index={1} title="Acme Q3 2026 results" href="https://example.com/q3" />
                  <SourceCard index={2} title="Investor letter" href="https://example.org/letter" />
                </SourceList>
              }
              actions={<MessageActions copyText="Revenue grew 12% on the quarter." onRegenerate={() => {}} onFeedbackChange={() => {}} />}
            >
              Revenue grew 12% on the quarter, led by the enterprise plan.
            </ChatMessage>
          </div>
        </Example>

        <Example
          title="Pending, streaming and error"
          code={`<ChatMessage status="pending" />
<ChatMessage status="streaming">Thursday at 14:00 works for</ChatMessage>
<ChatMessage status="error" error="The connection dropped. Try again." />`}
        >
          <div style={column}>
            <ChatMessage status="pending" />
            <ChatMessage status="streaming">Thursday at 14:00 works for</ChatMessage>
            <ChatMessage status="error" error="The connection dropped. Try again." />
          </div>
        </Example>

        <Example
          title="System note and small size"
          code={`<ChatMessage from="system">Atlas joined the conversation.</ChatMessage>
<ChatMessage size="sm">Compact replies for side panels.</ChatMessage>`}
        >
          <div style={column}>
            <ChatMessage from="system">Atlas joined the conversation.</ChatMessage>
            <ChatMessage size="sm">Compact replies for side panels.</ChatMessage>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="ChatMessage props (plus native attributes of <article>)"
          rows={[
            { name: 'from', type: "'user' | 'assistant' | 'system'", default: "'assistant'", description: 'Who wrote it. Sets alignment, default look and default name.' },
            { name: 'name', type: 'string', default: "'You' | 'Assistant' | 'System'", description: 'Display name; also the accessible name of the message.' },
            { name: 'avatar', type: 'ReactNode | null', description: 'Leading avatar. The assistant defaults to the AI mark; pass null to hide it.' },
            { name: 'timestamp', type: 'ReactNode', description: 'Visible time, rendered in a <time> element.' },
            { name: 'dateTime', type: 'string', description: 'Machine-readable time for <time datetime>.' },
            { name: 'showHeader', type: 'boolean', default: 'from !== "user"', description: 'Shows the name and time row. Hidden rows stay readable by screen readers.' },
            { name: 'status', type: "'pending' | 'streaming' | 'complete' | 'error'", default: "'complete'", description: 'pending shows typing dots, streaming adds a blinking caret, error shows the error text with an icon.' },
            { name: 'error', type: 'ReactNode', description: 'Error text for status="error".' },
            { name: 'reasoning', type: 'ReactNode', description: 'Slot above the body for Reasoning or AgentSteps.' },
            { name: 'footer', type: 'ReactNode', description: 'Slot under the body for SourceList or attachments.' },
            { name: 'actions', type: 'ReactNode', description: 'Slot at the end for MessageActions.' },
            { name: 'variant', type: "'bubble' | 'plain'", default: 'bubble for user, plain otherwise', description: 'bubble is a tinted rounded fill; plain is text on the page.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'sm tightens spacing and uses a 24px avatar. Text stays 14px.' },
            { name: 'pendingLabel', type: 'string', default: "'{name} is typing'", description: 'Accessible name of the typing indicator.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Render messages inside a ChatThread so new replies are followed and announced.',
            'Put Markdown output in children; paragraphs, lists, inline code and pre blocks are styled inside the body.',
            'The AI mark and the AI gradient belong to the assistant only. Give people a photo or initials Avatar.',
            'While a reply streams set status="streaming" and ChatThread busy, then status="complete" when it ends.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Each message is an <article> named by its sender, so screen-reader users can jump message by message.',
            'User names are visually hidden but still read. Avatars and the AI mark are aria-hidden: the name says who wrote it.',
            'aria-busy is set while pending or streaming; the typing dots have a name ("Atlas is typing"). The caret is decorative.',
            'Errors show an icon and text, never colour alone. The caret stops blinking under prefers-reduced-motion.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
