import { Button, Icon } from '@my-ds/ui';
import { useState } from 'react';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

export function ButtonDocs() {
  const [loading, setLoading] = useState(false);
  const save = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1500);
  };

  return (
    <DocSection id="button" title="Button" description="Triggers an action. Use one primary button per view; secondary, soft and ghost for everything else; danger only for destructive actions; positive, warning and lavender (new features) for status-led actions, and the toned secondary-* variants when a quieter coloured action is needed.">
      <CodeBlock label="Button import" code={`import { Button } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Variants"
          code={`<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="soft">Soft</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Delete</Button>`}
        >
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="soft">Soft</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Delete</Button>
        </Example>

        <Example
          title="Status and highlight colours"
          code={`<Button variant="positive">Approve</Button>
<Button variant="warning">Review changes</Button>
<Button variant="lavender">See what's new</Button>`}
        >
          <Button variant="positive">Approve</Button>
          <Button variant="warning">Review changes</Button>
          <Button variant="lavender" leadingIcon={<Icon name="stars" />}>See what's new</Button>
        </Example>

        <Example
          title="Toned secondary"
          code={`<Button variant="secondary-accent">Upgrade</Button>
<Button variant="secondary-positive">Mark resolved</Button>
<Button variant="secondary-warning">Snooze</Button>
<Button variant="secondary-danger">Remove</Button>
<Button variant="secondary-lavender">Try beta</Button>`}
        >
          <Button variant="secondary-accent">Upgrade</Button>
          <Button variant="secondary-positive">Mark resolved</Button>
          <Button variant="secondary-warning">Snooze</Button>
          <Button variant="secondary-danger">Remove</Button>
          <Button variant="secondary-lavender">Try beta</Button>
        </Example>

        <Example title="Sizes" code={`<Button size="xs">Extra small</Button>
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>`}>
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </Example>

        <Example title="States" code={`<Button disabled>Disabled</Button>
<Button loading={loading} onClick={save}>Save</Button>`}>
          <Button disabled>Disabled</Button>
          <Button variant="secondary" disabled>Disabled</Button>
          <Button loading={loading} onClick={save}>{loading ? 'Saving…' : 'Click to load'}</Button>
        </Example>

        <Example
          title="Front and tail icons"
          code={`<Button leadingIcon="add">New project</Button>
<Button variant="secondary" trailingIcon="arrow-right">Continue</Button>
<Button variant="secondary" leadingIcon="export" trailingIcon="alt-arrow-down">Export</Button>`}
        >
          <Button leadingIcon="add">New project</Button>
          <Button variant="secondary" trailingIcon="arrow-right">Continue</Button>
          <Button variant="secondary" leadingIcon="export" trailingIcon="alt-arrow-down">Export</Button>
        </Example>

        <Example title="Full width" code={`<Button fullWidth>Continue</Button>`}>
          <Button fullWidth>Continue</Button>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Button props (plus all native <button> attributes)"
          rows={[
            { name: 'variant', type: "'primary' | 'secondary' | 'soft' | 'ghost' | 'danger' | 'positive' | 'warning' | 'lavender' | 'secondary-accent' | 'secondary-positive' | 'secondary-warning' | 'secondary-danger' | 'secondary-lavender'", default: "'primary'", description: 'Visual emphasis. soft is a tinted, low-emphasis accent. positive, warning and lavender are solid status fills (lavender marks new or updated features). secondary-* keeps the flat Secondary look with a coloured label and edge.' },
            { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Height 22 / 26 / 32 / 40 (size-button-*).' },
            { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a spinner, sets aria-busy, ignores clicks but stays focusable.' },
            { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Stretches to the container width.' },
            { name: 'leadingIcon', type: 'IconName | ReactNode', description: 'Front slot: an icon name ("add") or any node. Sized to the button, hidden from screen readers, that side\'s padding tightens, and the loading spinner takes its place.' },
            { name: 'trailingIcon', type: 'IconName | ReactNode', description: 'Tail slot: an icon name ("alt-arrow-down" for a menu trigger, "arrow-right" for a next step) or a node such as a count. Hidden while loading.' },
            { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'Defaults to button so it never submits a form by accident.' },
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Native <button>: Tab to focus, Enter and Space to activate.',
            'Visible 2px focus ring (color-focus-ring) on :focus-visible only.',
            'Loading uses aria-busy + aria-disabled instead of disabled, so focus is not lost mid-action.',
            'Icons in the front and tail slots are aria-hidden; the label is always the accessible name.',
            'With no label the Button turns square and icon-only, and then needs aria-label. Prefer ButtonIcon for icon-only actions: it requires a label.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
