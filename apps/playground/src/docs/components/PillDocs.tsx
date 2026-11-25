import { Avatar, Pill, PillContainer } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const ACCOUNTS = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli'];

export function PillDocs() {
  const [accounts, setAccounts] = useState(ACCOUNTS);
  const [people, setPeople] = useState(['Ada Lovelace', 'Grace Hopper', 'Alan Turing']);

  return (
    <DocSection
      id="pill"
      eyebrow="Components"
      title="Pill"
      description="A compact, fully rounded token for a status, a tag or a selected value: a record in a lookup, a filter, a recipient. Removable pills sit in a PillContainer, a listbox with one Tab stop and arrow-key navigation."
    >
      <CodeBlock label="Pill import" code={`import { Pill, PillContainer } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Status"
          code={`<Pill variant="success" icon="check-circle" label="Approved" />
<Pill variant="warn" icon="pie-chart-2" label="In progress" />
<Pill variant="dashed" label="Not applicable" />
<Pill variant="danger" icon="close-circle" label="Failed" />
<Pill variant="purple" icon="eye" label="Waiting for approval" />
<Pill variant="accent" icon="round-arrow-right-up" label="Submitted" />
<Pill variant="warn" icon="clock-circle" label="Pending" />
<Pill variant="gray" icon="archive" label="Archived" />`}
        >
          <Pill variant="success" icon="check-circle" label="Approved" />
          <Pill variant="warn" icon="pie-chart-2" label="In progress" />
          <Pill variant="dashed" label="Not applicable" />
          <Pill variant="danger" icon="close-circle" label="Failed" />
          <Pill variant="purple" icon="eye" label="Waiting for approval" />
          <Pill variant="accent" icon="round-arrow-right-up" label="Submitted" />
          <Pill variant="warn" icon="clock-circle" label="Pending" />
          <Pill variant="gray" icon="archive" label="Archived" />
        </Example>

        <Example
          title="Tags and categories"
          code={`<Pill variant="sky" icon="folder" label="Folders" onRemove={…} />
<Pill variant="pink" label="VIP" onRemove={…} />
<Pill variant="danger" label="Emergency" onRemove={…} />
<Pill variant="purple" label="High balance" onRemove={…} />
<Pill variant="accent" label="First visit" onRemove={…} />`}
        >
          <Pill variant="sky" icon="folder" label="Folders" onRemove={() => {}} />
          <Pill variant="sky" icon="file" label="Files" onRemove={() => {}} />
          <Pill variant="sky" icon="gallery" label="Images" onRemove={() => {}} />
          <Pill variant="pink" label="VIP" onRemove={() => {}} />
          <Pill variant="danger" label="Emergency" onRemove={() => {}} />
          <Pill variant="purple" label="High balance" onRemove={() => {}} />
          <Pill variant="accent" label="First visit" onRemove={() => {}} />
        </Example>

        <Example
          title="People and presence"
          code={`<Pill label="Blake Daniels" avatar={<Avatar size="xs" name="Blake Daniels" />} />
<Pill variant="success" dot label="Online" />
<Pill variant="danger" dot label="Offline" />`}
        >
          <Pill label="Blake Daniels" avatar={<Avatar size="xs" name="Blake Daniels" />} />
          <Pill label="Liam Smith" avatar={<Avatar size="xs" name="Liam Smith" />} />
          <Pill label="Sophia Brown" avatar={<Avatar size="xs" name="Sophia Brown" />} />
          <Pill variant="success" dot label="Online" />
          <Pill variant="danger" dot label="Offline" />
        </Example>

        <Example title="Sizes — 22 / 26" code={`<Pill size="sm" label="Small" icon="tag" />
<Pill size="md" label="Medium" icon="tag" />`}>
          <Pill size="sm" label="Small" icon="tag" onRemove={() => {}} />
          <Pill size="md" label="Medium" icon="tag" onRemove={() => {}} />
        </Example>

        <Example
          title="Icon or avatar"
          code={`<Pill label="Acme" icon="case" />
<Pill label="Ada Lovelace" avatar={<Avatar size="xs" name="Ada Lovelace" />} />`}
        >
          <Pill label="Acme" icon="case" onRemove={() => {}} />
          <Pill label="Ada Lovelace" avatar={<Avatar size="xs" name="Ada Lovelace" />} onRemove={() => {}} />
        </Example>

        <Example
          title="Clickable and linked — filter chips, saved views, tags that open a list"
          code={`<Pill label="Status: Open" onClick={openFilter} onRemove={clear} />
<Pill label="Design" variant="accent" href="/tags/design" />`}
        >
          <Pill label="Status: Open" onClick={() => {}} onRemove={() => {}} />
          <Pill label="Design" variant="accent" href="#pill" />
          <Pill label="Overdue" variant="danger" icon="danger-circle" onClick={() => {}} />
        </Example>

        <Example title="States" code={`<Pill label="Read only" />
<Pill label="Disabled" disabled onRemove={…} />`}>
          <Pill label="Read only" />
          <Pill label="Removable" onRemove={() => {}} />
          <Pill label="Disabled" disabled onRemove={() => {}} />
        </Example>

        <Example
          title="Pill container (Tab in, arrows move, Backspace/Delete remove)"
          code={`<PillContainer label="Selected accounts">
  {accounts.map((name) => (
    <Pill key={name} label={name} icon="case" onRemove={() => remove(name)} />
  ))}
</PillContainer>`}
        >
          <div className="doc-stack">
            <PillContainer label="Selected accounts">
              {accounts.map((name) => (
                <Pill key={name} label={name} icon="case" onRemove={() => setAccounts((all) => all.filter((n) => n !== name))} />
              ))}
            </PillContainer>
            {accounts.length === 0 && <p className="doc-muted">All removed. <button type="button" onClick={() => setAccounts(ACCOUNTS)}>Reset</button></p>}
          </div>
        </Example>

        <Example
          title="Framed container"
          code={`<PillContainer label="Recipients" variant="framed" size="sm">…</PillContainer>`}
        >
          <div className="doc-stack">
            <PillContainer label="Recipients" variant="framed" size="sm">
              {people.map((name) => (
                <Pill
                  key={name}
                  label={name}
                  variant="accent"
                  avatar={<Avatar size="xs" name={name} />}
                  onRemove={() => setPeople((all) => all.filter((n) => n !== name))}
                />
              ))}
            </PillContainer>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Pill props (plus native span attributes)"
          rows={[
            { name: 'label', type: 'ReactNode', description: 'Visible text and accessible name.' },
            { name: 'variant', type: "'neutral' | 'gray' | 'accent' | 'success' | 'warn' | 'danger' | 'purple' | 'pink' | 'sky' | 'dashed'", default: "'neutral'", description: 'neutral: surface + grey edge (people, countries) · gray: archived · accent: submitted, info · success · warn: in progress, pending · danger: failed, invalid · purple / pink / sky: categories · dashed: empty or not applicable.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: '22 / 26. Inside a container, defaults to the container size.' },
            { name: 'icon', type: 'IconName | ReactNode', description: 'Leading decorative icon.' },
            { name: 'avatar', type: 'ReactNode', description: 'Leading avatar or round flag (replaces icon); shrunk to fit.' },
            { name: 'dot', type: 'boolean', default: 'false', description: 'Leading status dot in the text colour (Online, Offline), when there is no avatar or icon.' },
            { name: 'onClick', type: '(event) => void', description: 'Makes the pill clickable: the label becomes a button. Standalone only; inside a PillContainer a pill is a selected value.' },
            { name: 'href', type: 'string', description: 'Makes the pill a link: the label becomes an anchor (javascript:, data: and vbscript: URLs are dropped).' },
            { name: 'linkProps', type: 'AnchorHTMLAttributes', description: 'target, rel and other anchor props for href.' },
            { name: 'onRemove', type: '() => void', description: 'Makes the pill removable (× button, Backspace, Delete).' },
            { name: 'removeLabel', type: 'string', default: '"Remove <label>"', description: 'Accessible name of the × button.' },
            { name: 'disabled', type: 'boolean', default: 'false', description: 'Greyed out, aria-disabled, cannot be removed.' },
          ]}
        />
        <PropsTable
          caption="PillContainer props (plus native div attributes)"
          rows={[
            { name: 'label', type: 'string', description: 'Required accessible name of the listbox.' },
            { name: 'variant', type: "'bare' | 'framed'", default: "'bare'", description: 'framed: pills on a tinted frame, like a multi-select selection area.' },
            { name: 'size', type: "'sm' | 'md'", description: 'Default size of the pills inside.' },
            { name: 'removeHint', type: 'string', default: "'Press Delete or Backspace to remove.'", description: 'Description read with each removable pill.' },
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Standalone: the pill is plain text plus a real × <button> labelled "Remove <label>"; Backspace/Delete on it remove too.',
            'In a PillContainer: role="listbox" (aria-orientation="horizontal") of role="option" pills with a roving tabindex — one Tab stop for the whole set.',
            'Left/Right (and Up/Down) move between pills and wrap; Home/End jump to the ends; Right/Left swap in right-to-left layouts.',
            'Backspace or Delete removes the focused pill; focus moves to the next pill, else the previous one, else the container — it is never lost.',
            'Each removable option is described by a hidden "Press Delete or Backspace to remove." hint; the × buttons are tabindex="-1" to avoid extra stops.',
            'Focus ring (1px border-focus + shadow-focus) on :focus-visible; a transparent border keeps an edge in forced-colors mode.',
            'Colour is never the only signal: status pills carry a word (and usually an icon), and the dot is decorative (aria-hidden).',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
