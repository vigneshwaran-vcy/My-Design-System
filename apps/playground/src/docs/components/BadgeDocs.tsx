import { Badge, Icon } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const variants = ['neutral', 'accent', 'success', 'warn', 'danger', 'outline'] as const;

export function BadgeDocs() {

  return (
    <DocSection id="badge" title="Badge" description="A small label for status, counts and categories. Subtle by default; solid for high-emphasis states; outline for neutral metadata. It is never interactive: for a removable value (a filter, tag or recipient) use Pill.">
      <CodeBlock label="Badge import" code={`import { Badge } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Variants"
          code={`<Badge>Neutral</Badge>
<Badge variant="accent">Accent</Badge>
<Badge variant="success">Success</Badge>
<Badge variant="warn">Warn</Badge>
<Badge variant="danger">Danger</Badge>
<Badge variant="outline">Outline</Badge>`}
        >
          {variants.map((v) => (
            <Badge key={v} variant={v}>{v[0].toUpperCase() + v.slice(1)}</Badge>
          ))}
        </Example>

        <Example
          title="Solid"
          code={`<Badge appearance="solid" variant="accent">Beta</Badge>
<Badge appearance="solid" variant="success">Live</Badge>
<Badge appearance="solid" variant="danger">3</Badge>`}
        >
          {variants.map((v) => (
            <Badge key={v} appearance="solid" variant={v}>{v[0].toUpperCase() + v.slice(1)}</Badge>
          ))}
        </Example>

        <Example title="Sizes" code={`<Badge size="sm">Small</Badge>
<Badge size="md">Medium</Badge>`}>
          <Badge size="sm" variant="accent">Small</Badge>
          <Badge size="md" variant="accent">Medium</Badge>
        </Example>

        <Example
          title="Status dot"
          code={`<Badge dot variant="success">Active</Badge>
<Badge dot variant="warn">Trial ends soon</Badge>
<Badge dot variant="danger">Suspended</Badge>
<Badge dot>Invited</Badge>`}
        >
          <Badge dot variant="success">Active</Badge>
          <Badge dot variant="warn">Trial ends soon</Badge>
          <Badge dot variant="danger">Suspended</Badge>
          <Badge dot>Invited</Badge>
        </Example>

        <Example title="With icon" code={`<Badge icon={<Icon name="star" />} variant="accent">Featured</Badge>`}>
          <Badge icon={<Icon name="star" />} variant="accent">Featured</Badge>
          <Badge icon={<Icon name="flag" />} variant="warn" appearance="solid">Flagged</Badge>
        </Example>

        <Example title="AI generated" code={`<Badge variant="ai" icon={<Icon name="stars" />}>AI generated</Badge>
<Badge variant="ai" size="sm" dot>AI summary</Badge>`}>
          <Badge variant="ai" icon={<Icon name="stars" />}>AI generated</Badge>
          <Badge variant="ai" size="sm" dot>AI summary</Badge>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Badge props (plus all native <span> attributes)"
          rows={[
            { name: 'variant', type: "'neutral' | 'accent' | 'success' | 'warn' | 'danger' | 'outline' | 'ai'", default: "'neutral'", description: 'Colour intent. outline is a neutral ring with no fill. ai marks AI-generated content (AI tint with gradient text, the same in both appearances); use it only for AI features.' },
            { name: 'appearance', type: "'subtle' | 'solid'", default: "'subtle'", description: 'subtle = tinted bg-*-subtle with coloured text; solid = bg-* fill with text-on-*.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Height 16 / 20; font-size-2xs / xs.' },
            { name: 'dot', type: 'boolean', default: 'false', description: 'Leading status dot in the variant colour.' },
            { name: 'icon', type: 'ReactNode', description: 'Decorative leading icon (aria-hidden).' },
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Renders as an inline <span>; the text is the accessible content. Never rely on colour alone — the dot and label carry meaning together.',
            'Subtle and solid pairs are AA-contrast text/background tokens in both themes.',
            'Icons and dots are aria-hidden. A Badge is never interactive; for a removable value (a filter, tag or recipient) use Pill.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
