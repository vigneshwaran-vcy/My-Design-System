import { StatusIcon } from '@my-ds/ui';
import { CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

export function StatusIconDocs() {
  return (
    <DocSection
      id="status-icon"
      title="Status icon"
      description="The one status mark for overlays and messages: a flat solid disc in the status colour with a plain on-colour glyph. Toast and Prompt use it, and so should any banner or notice, so every message reads the same."
    >
      <CodeBlock label="StatusIcon import" code={`import { StatusIcon } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Variants"
          code={`<StatusIcon variant="neutral" />
<StatusIcon variant="info" />
<StatusIcon variant="success" />
<StatusIcon variant="warn" />
<StatusIcon variant="danger" />`}
        >
          <StatusIcon variant="neutral" />
          <StatusIcon variant="info" />
          <StatusIcon variant="success" />
          <StatusIcon variant="warn" />
          <StatusIcon variant="danger" />
        </Example>

        <Example
          title="Sizes"
          code={`<StatusIcon size="xs" />
<StatusIcon size="sm" />
<StatusIcon size="md" />
<StatusIcon size="lg" />`}
        >
          <StatusIcon size="xs" />
          <StatusIcon size="sm" />
          <StatusIcon size="md" />
          <StatusIcon size="lg" />
        </Example>

        <Example
          title="Where each size is used"
          code={`// xs / sm: Toast and Alert, growing with their content (a banner uses xs)
// md: a toast with an action (matches a small ButtonIcon)
// lg: Prompt and modal headers`}
        >
          <StatusIcon size="md" variant="success" label="Saved" />
          <StatusIcon size="lg" variant="warn" label="Warning" />
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="StatusIcon props (rest props, className and ref go to the span)"
          rows={[
            { name: 'variant', type: "'neutral' | 'info' | 'success' | 'warn' | 'danger'", default: "'info'", description: 'Picks the disc colour and the default glyph.' },
            { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Disc and glyph size, on the icon-button scale.' },
            { name: 'icon', type: 'IconName', description: 'Overrides the variant’s glyph.' },
            { name: 'label', type: 'string', description: 'Accessible name. Without it the icon is decorative and hidden from assistive tech.' },
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
