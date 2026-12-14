import {
  AgentStep,
  AgentSteps,
  ApprovalRequest,
  Badge,
  ChatInput,
  ChatMessage,
  ChatThread,
  Citation,
  Dropdown,
  Icon,
  MessageActions,
  PromptSuggestions,
  Reasoning,
  SourceCard,
  SourceList,
  type AgentStepStatus,
  type ApprovalStatus,
  type ChatMessageStatus,
  type MessageFeedback,
  type PromptSuggestion,
} from '@my-ds/ui';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Checklist, CodeBlock, DocSection, SubSection } from '../DocBlocks';

/* ---------- Demo data ---------- */

const MODELS = [
  { value: 'atlas-pro', label: 'Atlas Pro', description: 'Best for analysis and long documents' },
  { value: 'atlas-fast', label: 'Atlas Fast', description: 'Quick answers, lower cost' },
];

const STARTERS: PromptSuggestion[] = [
  { label: 'Summarise Acme’s Q3 results', description: 'Search the web and cite sources', icon: 'chart-2' },
  { label: 'Email the summary to finance', description: 'Drafts an email and asks before sending', icon: 'letter' },
];

const FOLLOW_UPS: PromptSuggestion[] = [
  { label: 'Make it shorter' },
  { label: 'Email the summary to finance', icon: 'letter' },
];

const SOURCES = [
  { index: 1, title: 'Acme Q3 2026 results', href: 'https://example.com/acme-q3', snippet: 'Revenue rose 12% to $48M, with the enterprise plan up 30%.' },
  { index: 2, title: 'Acme investor letter', href: 'https://investors.example.org/letter', snippet: 'Enterprise is expected to keep leading growth.' },
];

/** The answer as text runs, some ending in a citation number. */
const ANSWER: Array<{ text: string; cite?: number }> = [
  { text: 'Acme’s revenue grew 12% on the quarter to $48M', cite: 1 },
  { text: ', led by the enterprise plan, which grew 30%', cite: 2 },
  { text: '. Churn held steady at 2%, and the company expects enterprise to keep leading growth next year.' },
];
const ANSWER_LENGTH = ANSWER.reduce((n, part) => n + part.text.length, 0);

interface Step {
  title: string;
  icon?: 'global' | 'document-text' | 'pen' | 'letter';
  status: AgentStepStatus;
  meta?: string;
  input?: string;
  output?: string;
}

interface Message {
  id: number;
  from: 'user' | 'assistant';
  text?: string;
  status: ChatMessageStatus;
  thinking?: 'thinking' | 'done';
  steps?: Step[];
  /** Characters of ANSWER revealed so far. */
  shown?: number;
  approval?: ApprovalStatus;
  feedback?: MessageFeedback;
}

/** ANSWER cut to `shown` characters; a citation appears once its run is complete. */
function AnswerText({ shown }: { shown: number }) {
  let left = shown;
  return (
    <p>
      {ANSWER.map((part, i) => {
        if (left <= 0) return null;
        const visible = part.text.slice(0, left);
        left -= part.text.length;
        const source = part.cite ? SOURCES[part.cite - 1] : undefined;
        return (
          <Fragment key={i}>
            {visible}
            {source && left >= 0 && <Citation index={source.index} title={source.title} href={source.href} />}
          </Fragment>
        );
      })}
    </p>
  );
}

/* ---------- The demo ---------- */

function AiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [model, setModel] = useState(MODELS[0].value);
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const later = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
  const update = (id: number, patch: Partial<Message> | ((m: Message) => Partial<Message>)) =>
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, ...(typeof patch === 'function' ? patch(m) : patch) } : m)));
  const setStep = (id: number, index: number, patch: Partial<Step>) =>
    update(id, (m) => ({ steps: m.steps?.map((s, i) => (i === index ? { ...s, ...patch } : s)) }));

  const busy = messages.some((m) => m.status === 'pending' || m.status === 'streaming');

  const stream = (id: number) => {
    update(id, { status: 'streaming', shown: 0 });
    const tick = (shown: number) => {
      update(id, { shown });
      if (shown >= ANSWER_LENGTH) update(id, { status: 'complete' });
      else later(40, () => tick(Math.min(ANSWER_LENGTH, shown + 6)));
    };
    tick(0);
  };

  const research = (id: number) => {
    update(id, {
      thinking: 'thinking',
      steps: [
        { title: 'search_web', icon: 'global', status: 'running', input: '{\n  "query": "Acme Q3 2026 results"\n}' },
        { title: 'read_page', icon: 'document-text', status: 'pending', input: '{\n  "url": "https://example.com/acme-q3"\n}' },
      ],
    });
    later(1200, () => {
      setStep(id, 0, { status: 'done', meta: '1.2s', output: '8 results from 5 sites' });
      setStep(id, 1, { status: 'running' });
    });
    later(2300, () => {
      setStep(id, 1, { status: 'done', meta: '1.1s', output: 'Revenue $48M (+12%), enterprise +30%, churn 2%' });
      update(id, { thinking: 'done' });
      stream(id);
    });
  };

  const draftEmail = (id: number) => {
    update(id, {
      thinking: 'thinking',
      steps: [{ title: 'Draft the email', icon: 'pen', status: 'running' }],
    });
    later(1100, () => {
      setStep(id, 0, { status: 'done', meta: '1.1s' });
      update(id, { thinking: 'done', status: 'complete', text: 'I drafted the summary for the finance team. Send it?', approval: 'pending' });
    });
  };

  const decide = (id: number, approved: boolean) => {
    if (!approved) {
      update(id, { approval: 'denied' });
      return;
    }
    update(id, (m) => ({
      approval: 'approved',
      steps: [...(m.steps ?? []), { title: 'gmail.send', icon: 'letter', status: 'running', input: '{\n  "to": "finance@example.com"\n}' }],
    }));
    later(1000, () => setStep(id, 1, { status: 'done', meta: '1.0s', output: 'Message sent' }));
  };

  const send = (text: string) => {
    const user: Message = { id: nextId.current++, from: 'user', text, status: 'complete' };
    const reply: Message = { id: nextId.current++, from: 'assistant', status: 'pending' };
    setMessages((all) => [...all, user, reply]);
    if (/email|send/i.test(text)) later(500, () => draftEmail(reply.id));
    else later(500, () => research(reply.id));
  };

  const last = messages[messages.length - 1];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--ds-space-3)',
        width: '100%',
        height: 'calc(var(--ds-size-panel-lg) + var(--ds-size-panel-sm))',
        padding: 'var(--ds-space-3)',
        boxSizing: 'border-box',
        borderRadius: 'var(--ds-radius-xl)',
        background: 'var(--ds-color-bg-frame)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-space-2)', paddingInline: 'var(--ds-space-1)' }}>
        <strong style={{ fontSize: 'var(--ds-font-size-sm)' }}>Atlas</strong>
        <Badge variant="ai" size="sm" icon={<Icon name="stars" />}>
          AI
        </Badge>
        <span style={{ marginInlineStart: 'auto', color: 'var(--ds-color-text-muted)', fontSize: 'var(--ds-font-size-xs)' }}>
          Answers can be wrong. Check the sources.
        </span>
      </div>

      <div style={{ flex: '1 1 auto', minHeight: 0, borderRadius: 'calc(var(--ds-radius-xl) - var(--ds-space-3))', background: 'var(--ds-color-bg-surface)', boxShadow: 'var(--ds-shadow-surface)' }}>
        <ChatThread
          label="Chat with Atlas"
          busy={busy}
          empty={
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--ds-space-4)', width: '100%', maxWidth: 'var(--ds-size-panel-xl)' }}>
              <p style={{ margin: 0, fontSize: 'var(--ds-font-size-lg)', fontWeight: 'var(--ds-font-weight-semibold)', color: 'var(--ds-color-text-default)' }}>
                What can I help with?
              </p>
              <PromptSuggestions variant="card" label="Try asking" items={STARTERS} onSelect={(item) => send(item.label)} style={{ alignSelf: 'stretch' }} />
            </div>
          }
        >
          {messages.map((m) =>
            m.from === 'user' ? (
              <ChatMessage key={m.id} from="user" actions={<MessageActions copyText={m.text} />}>
                {m.text}
              </ChatMessage>
            ) : (
              <ChatMessage
                key={m.id}
                name="Atlas"
                status={m.status}
                reasoning={
                  m.steps && (
                    <Reasoning status={m.thinking} title={m.thinking === 'thinking' ? 'Working…' : `Used ${m.steps.length} tools`}>
                      <AgentSteps size="sm" label="Atlas steps">
                        {m.steps.map((s) => (
                          <AgentStep key={s.title} {...s} />
                        ))}
                      </AgentSteps>
                    </Reasoning>
                  )
                }
                footer={
                  (m.approval || (m.shown !== undefined && m.status === 'complete')) && (
                  <>
                    {m.approval && (
                      <ApprovalRequest
                        size="sm"
                        title="Send this email to finance@example.com?"
                        description="Subject: Acme Q3 summary. One paragraph with both sources linked."
                        tool="gmail.send"
                        status={m.approval}
                        approvedText="Approved · email sent"
                        onApprove={() => decide(m.id, true)}
                        onDeny={() => decide(m.id, false)}
                      />
                    )}
                    {m.shown !== undefined && m.status === 'complete' && (
                      <SourceList>
                        {SOURCES.map((s) => (
                          <SourceCard key={s.index} size="sm" {...s} />
                        ))}
                      </SourceList>
                    )}
                  </>
                  )
                }
                actions={
                  m.status === 'complete' && (
                    <MessageActions
                      copyText={m.text ?? ANSWER.map((p) => p.text).join('')}
                      onRegenerate={() => send('Summarise Acme’s Q3 results')}
                      feedback={m.feedback ?? null}
                      onFeedbackChange={(feedback) => update(m.id, { feedback })}
                    />
                  )
                }
              >
                {m.shown !== undefined ? <AnswerText shown={m.shown} /> : m.text}
              </ChatMessage>
            ),
          )}
          {last?.from === 'assistant' && last.status === 'complete' && !last.approval && (
            <PromptSuggestions size="sm" label="Follow-up suggestions" items={FOLLOW_UPS} onSelect={(item) => send(item.label)} />
          )}
        </ChatThread>
      </div>

      <ChatInput
        label="Message Atlas"
        generating={busy}
        onStop={() => {
          timers.current.forEach((t) => window.clearTimeout(t));
          setMessages((all) => all.map((m) => (m.status === 'pending' || m.status === 'streaming' ? { ...m, status: 'complete', thinking: 'done' } : m)));
        }}
        onSubmit={send}
        hint="Enter to send · Shift+Enter for a new line"
        actions={
          <Dropdown label="Model" hideLabel size="sm" options={MODELS} value={model} onChange={setModel} />
        }
      />
    </div>
  );
}

export function AiChatExampleDocs() {
  return (
    <DocSection
      id="ai-chat-example"
      title="AI chat example"
      description="A working assistant built only from design-system parts: starter prompts, a streaming reply with reasoning, tool steps and citations, an approval before an action, message actions and the composer with a model picker. Try a starter, then the email follow-up."
    >
      <SubSection title="Live demo">
        <AiChat />
      </SubSection>

      <SubSection title="How it is built">
        <Checklist
          items={[
            <>
              <strong>ChatThread</strong> holds the conversation; <code>busy</code> is on while any reply is pending or streaming, so screen readers hear the finished reply once.
            </>,
            <>
              <strong>PromptSuggestions</strong> fills the empty state (cards) and offers follow-ups under the last reply (chips).
            </>,
            <>
              Each reply is a <strong>ChatMessage</strong>: <code>status</code> goes pending → streaming → complete; <strong>Reasoning</strong> wraps the <strong>AgentSteps</strong> it ran.
            </>,
            <>
              <strong>Citation</strong> numbers appear in the text as each sentence completes; the <strong>SourceList</strong> follows when the reply is done.
            </>,
            <>
              Actions that send or change data wait for an <strong>ApprovalRequest</strong>; the action runs as a new step only after Approve.
            </>,
            <>
              <strong>MessageActions</strong> (copy, regenerate, feedback) appear when a reply is complete. <strong>ChatInput</strong> turns its send button into Stop while generating; the model picker is a small <strong>Dropdown</strong>.
            </>,
            <>
              The AI gradient appears only on AI parts: the assistant mark, the <code>ai</code> Badge, the thinking ring and text, and the approval edge.
            </>,
          ]}
        />
      </SubSection>

      <SubSection title="Skeleton">
        <CodeBlock
          label="AI chat skeleton"
          code={`<ChatThread label="Chat with Atlas" busy={busy} empty={<PromptSuggestions variant="card" items={starters} onSelect={send} />}>
  {messages.map((m) =>
    m.from === 'user' ? (
      <ChatMessage key={m.id} from="user">{m.text}</ChatMessage>
    ) : (
      <ChatMessage
        key={m.id}
        name="Atlas"
        status={m.status}
        reasoning={<Reasoning status={m.thinking}><AgentSteps size="sm">{m.steps.map(toStep)}</AgentSteps></Reasoning>}
        footer={<SourceList>{m.sources.map((s) => <SourceCard key={s.index} size="sm" {...s} />)}</SourceList>}
        actions={<MessageActions copyText={m.text} onRegenerate={() => regenerate(m.id)} onFeedbackChange={(f) => rate(m.id, f)} />}
      >
        <Markdown text={m.text} />
      </ChatMessage>
    ),
  )}
</ChatThread>
<ChatInput label="Message Atlas" generating={busy} onStop={stop} onSubmit={send} actions={<Dropdown label="Model" hideLabel size="sm" options={models} value={model} onChange={setModel} />} />`}
        />
      </SubSection>
    </DocSection>
  );
}
