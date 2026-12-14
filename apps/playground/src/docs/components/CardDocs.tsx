import { Avatar, Button, ButtonIcon, Card, CardBody, CardDetails, CardFooter, CardHeader, Input } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const demo = (variant: 'elevated' | 'outlined' | 'filled') => (
  <Card variant={variant} className="doc-card-demo">
    <CardHeader title={variant} description="Surface variant" />
    <CardBody>Groups related content on one surface.</CardBody>
  </Card>
);

export function CardDocs() {
  return (
    <DocSection id="card" title="Card" description="A surface that groups related content. Compose with CardHeader, CardBody and CardFooter.">
      <CodeBlock label="Card import" code={`import { Card, CardHeader, CardBody, CardFooter } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example title="Variants" code={`<Card variant="elevated">…</Card>
<Card variant="outlined">…</Card>
<Card variant="filled">…</Card>`}>
          {demo('elevated')}
          {demo('outlined')}
          {demo('filled')}
        </Example>

        <Example
          title="Interactive"
          code={`<Card variant="elevated" interactive>…</Card>
<Card variant="outlined" interactive>…</Card>
<Card variant="filled" interactive>…</Card>`}
        >
          {(['elevated', 'outlined', 'filled'] as const).map((variant) => (
            <Card key={variant} variant={variant} interactive className="doc-card-demo">
              <CardHeader title={variant} description="Hover me" />
              <CardBody>Clickable cards deepen their edge, shadow or fill.</CardBody>
            </Card>
          ))}
        </Example>

        <Example
          title="Record row"
          code={`<Card variant="outlined" padding="sm" as="article">
  <CardHeader
    compact
    title="Acme Corporation"
    href="/accounts/acme"
    media={<Avatar name="Acme Corporation" size="sm" />}
    action={<ButtonIcon variant="bare" size="xs" icon="menu-dots" label="Acme Corporation actions" />}
  />
  <CardDetails items={[{ label: 'Owner', value: 'Ada Lovelace' }, { label: 'Stage', value: 'Negotiation' }]} />
</Card>`}
        >
          <Card variant="outlined" padding="sm" as="article" className="doc-card-demo">
            <CardHeader
              compact
              title="Acme Corporation"
              href="#card"
              media={<Avatar name="Acme Corporation" size="sm" />}
              action={<ButtonIcon variant="bare" size="xs" icon="menu-dots" label="Acme Corporation actions" />}
            />
            <CardDetails items={[{ label: 'Owner', value: 'Ada Lovelace' }, { label: 'Stage', value: 'Negotiation' }]} />
          </Card>
        </Example>

        <Example
          title="Plain rows in a list"
          code={`<ul>
  <li><Card variant="plain" padding="sm" interactive>
    <CardHeader compact title="Grace Hopper" href="/people/grace" description="Customer since 2021" media={<Avatar name="Grace Hopper" size="sm" />} />
  </Card></li>
</ul>`}
        >
          <ul className="doc-stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {['Grace Hopper', 'Alan Turing', 'Katherine Johnson'].map((name) => (
              <li key={name}>
                <Card variant="plain" padding="sm" interactive>
                  <CardHeader compact title={name} href="#card" description="Customer since 2021" media={<Avatar name={name} size="sm" />} action={<ButtonIcon variant="bare" size="xs" icon="menu-dots" label={`${name} actions`} />} />
                </Card>
              </li>
            ))}
          </ul>
        </Example>

        <Example title="Padding" code={`<Card padding="sm">…</Card>
<Card padding="md">…</Card>
<Card padding="lg">…</Card>`}>
          {(['sm', 'md', 'lg'] as const).map((p) => (
            <Card key={p} variant="outlined" padding={p} className="doc-card-demo">
              <CardHeader title={`padding="${p}"`} />
            </Card>
          ))}
        </Example>

        <Example
          title="Composition"
          code={`<Card as="form" aria-labelledby="beta-title" onSubmit={…}>
  <CardHeader title="Join the beta" titleId="beta-title" description="…" />
  <CardBody><Input label="Email" type="email" required /></CardBody>
  <CardFooter>
    <Button variant="secondary" type="reset">Clear</Button>
    <Button type="submit">Request access</Button>
  </CardFooter>
</Card>`}
        >
          <Card as="form" aria-labelledby="beta-title" className="doc-card-form" onSubmit={(e) => e.preventDefault()}>
            <CardHeader
              title="Join the beta"
              titleId="beta-title"
              description="We'll email you when your seat is ready."
              action={<Button variant="secondary" size="sm">Learn more</Button>}
            />
            <CardBody className="doc-stack">
              <Input label="Name" placeholder="Ada Lovelace" />
              <Input label="Email" type="email" required hint="Work email preferred." />
            </CardBody>
            <CardFooter>
              <Button variant="secondary" type="reset">Clear</Button>
              <Button type="submit">Request access</Button>
            </CardFooter>
          </Card>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Card props (plus native HTML attributes)"
          rows={[
            { name: 'variant', type: "'elevated' | 'outlined' | 'filled' | 'ai' | 'plain'", default: "'elevated'", description: 'Shadow, border only, tinted surface, AI edge, or plain (no surface, for list rows).' },
            { name: 'padding', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Inner padding 0 / 12 / 16 / 24.' },
            { name: 'as', type: "'div' | 'section' | 'article' | 'form'", default: "'div'", description: 'Semantic element.' },
          ]}
        />
        <PropsTable
          caption="CardHeader props"
          rows={[
            { name: 'title', type: 'ReactNode', description: 'Required heading text.' },
            { name: 'titleAs', type: "'h2' … 'h6'", default: "'h3'", description: 'Heading level — match the page outline.' },
            { name: 'titleId', type: 'string', description: 'Id for aria-labelledby on the Card.' },
            { name: 'description', type: 'ReactNode', description: 'Muted supporting text.' },
            { name: 'media', type: 'ReactNode', description: 'Leading avatar, icon tile or image.' },
            { name: 'href', type: 'string', description: 'Turns the title into a link (unsafe URL schemes are dropped). The link and actions are the click targets, not the whole card.' },
            { name: 'linkProps', type: 'AnchorHTMLAttributes', description: 'target, rel and other anchor props for href.' },
            { name: 'compact', type: 'boolean', default: 'false', description: 'Row-sized 14px title for list items and records, instead of the 18px card heading.' },
            { name: 'action', type: 'ReactNode', description: 'Trailing slot, e.g. a ghost Button or a bare xs ButtonIcon.' },
          ]}
        />
        <PropsTable
          caption="CardDetails props (plus native <dl> attributes)"
          rows={[{ name: 'items', type: '{ label, value }[]', description: 'Key/value lines, rendered as a <dl> of <dt>/<dd> pairs.' }]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'Put links and buttons inside the card; with a record row, the title link and the actions are the click targets, so there are no nested interactive elements.',
            'Use as="section" or "article" with aria-labelledby={titleId} when the card is a landmark.',
            'Pick titleAs so headings stay in order with the rest of the page.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
