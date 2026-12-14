import { AgentStep, AgentSteps, Button, type AgentStepStatus } from '@my-ds/ui';
import { useEffect, useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const full = { width: '100%' } as const;

/** Steps that run one after another when started, to show the live states. */
function LiveRun() {
  const [tick, setTick] = useState(-1);
  useEffect(() => {
    if (tick < 0 || tick >= 5) return;
    const t = window.setTimeout(() => setTick((n) => n + 1), 1200);
    return () => window.clearTimeout(t);
  }, [tick]);
  const state = (i: number): AgentStepStatus => (tick > i ? 'done' : tick === i ? 'running' : 'pending');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 'var(--ds-space-3)' }}>
    <Button variant="secondary" size="sm" leadingIcon="play" onClick={() => setTick(0)}>
      {tick < 0 ? 'Run agent' : 'Run again'}
    </Button>
    <AgentSteps label="Agent run" variant="framed" style={{ alignSelf: 'stretch' }}>
      <AgentStep title="Plan the task" status={state(0)} meta={tick > 0 ? '0.4s' : undefined} />
      <AgentStep title="search_web" icon="global" status={state(1)} meta={tick > 1 ? '1.2s' : undefined} input={'{ "query": "Acme Q3 revenue" }'} output="8 results from 5 sites" />
      <AgentStep title="read_file" icon="document-text" status={state(2)} input={'{ "path": "finance/q3.xlsx" }'} output="12 sheets, 4,210 rows" />
      <AgentStep title="Write the summary" icon="pen" status={state(3)} />
      <AgentStep title="Post to #finance" icon="letter" status={state(4)} />
    </AgentSteps>
    </div>
  );
}

export function AgentStepsDocs() {
  return (
    <DocSection
      id="agent-steps"
      title="AgentSteps"
      description="A timeline of what an agent is doing: each step or tool call has a status marker on a rail, a title and timing, and opens to show the tool's input and output. Use it in a chat reply or a run panel."
    >
      <CodeBlock label="AgentSteps import" code={`import { AgentStep, AgentSteps } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="All statuses"
          code={`<AgentSteps label="Agent run">
  <AgentStep title="Plan the task" status="done" meta="0.4s" description="3 sub-tasks" />
  <AgentStep
    title="search_web"
    icon="global"
    status="done"
    meta="1.2s"
    input={JSON.stringify({ query: 'Acme Q3 revenue' }, null, 2)}
    output="8 results from 5 sites"
  />
  <AgentStep title="read_file" icon="document-text" status="error" output="Permission denied: finance/q3.xlsx" />
  <AgentStep title="Write the summary" icon="pen" status="running" />
  <AgentStep title="Post to #finance" icon="letter" status="pending" />
  <AgentStep title="Email the board" status="skipped" />
</AgentSteps>`}
        >
          <div style={full}>
            <AgentSteps label="Agent run">
              <AgentStep title="Plan the task" status="done" meta="0.4s" description="3 sub-tasks" />
              <AgentStep title="search_web" icon="global" status="done" meta="1.2s" input={'{\n  "query": "Acme Q3 revenue"\n}'} output="8 results from 5 sites" defaultOpen />
              <AgentStep title="read_file" icon="document-text" status="error" meta="0.1s" output="Permission denied: finance/q3.xlsx" />
              <AgentStep title="Write the summary" icon="pen" status="running" />
              <AgentStep title="Post to #finance" icon="letter" status="pending" />
              <AgentStep title="Email the board" status="skipped" />
            </AgentSteps>
          </div>
        </Example>

        <Example title="Live run, framed" code={`<AgentSteps variant="framed">{steps.map((s) => <AgentStep key={s.id} {...s} />)}</AgentSteps>`}>
          <div style={full}>
            <LiveRun />
          </div>
        </Example>

        <Example title="Small" code={`<AgentSteps size="sm">…</AgentSteps>`}>
          <div style={full}>
            <AgentSteps size="sm">
              <AgentStep title="Searched 5 sites" status="done" meta="1.2s" />
              <AgentStep title="Reading 3 pages" status="running" />
            </AgentSteps>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="AgentSteps props (plus native attributes of the <ol>)"
          rows={[
            { name: 'label', type: 'string', default: "'Agent steps'", description: 'Accessible name of the list.' },
            { name: 'variant', type: "'plain' | 'framed'", default: "'plain'", description: 'framed puts the steps on a surface panel with a ring edge.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Row height 26 or 32; marker 16 or 20.' },
          ]}
        />
        <PropsTable
          caption="AgentStep props (plus native attributes of the <li>)"
          rows={[
            { name: 'title', type: 'ReactNode', description: 'The step or tool name. Plain text keeps the status announcement readable.' },
            { name: 'status', type: "'pending' | 'running' | 'done' | 'error' | 'skipped'", default: "'pending'", description: 'Marker: hollow ring, turning AI ring, check, ×, or −. Also spoken as a word.' },
            { name: 'description', type: 'ReactNode', description: 'Muted line under the title.' },
            { name: 'meta', type: 'ReactNode', description: 'Right-aligned detail such as "1.2s" or "3 results".' },
            { name: 'icon', type: 'IconName | ReactNode', description: 'Tool icon before the title.' },
            { name: 'input · output', type: 'ReactNode', description: 'Tool input and output. Strings render in a scrollable code block. Either makes the row a disclosure.' },
            { name: 'children', type: 'ReactNode', description: 'Custom details, after input and output.' },
            { name: 'open · defaultOpen · onOpenChange', type: 'boolean · boolean · (open) => void', default: 'defaultOpen false', description: 'Controlled or uncontrolled open state.' },
            { name: 'inputLabel · outputLabel', type: 'string', default: "'Input' · 'Output'", description: 'Section captions.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Show tool names as the agent calls them (search_web) or as plain verbs (Searching the web); stay consistent in one product.',
            'Keep raw input and output behind the disclosure; most people only need the titles and statuses.',
            'For an action that needs a person first, add an ApprovalRequest after the step that is waiting.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'An ordered list with a name. Each step reads its title and status word ("search_web, Done"); colour and marker are never the only signal.',
            'Status changes are announced politely ("search_web: Done") without moving focus.',
            'Steps with details are disclosure buttons (aria-expanded, aria-controls); code blocks are focusable so long output scrolls from the keyboard.',
            'The running ring stops under prefers-reduced-motion; markers and the rail keep an edge in forced-colors mode.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
