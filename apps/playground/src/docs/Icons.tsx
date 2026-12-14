import { EmptyState, Icon, iconNames, type IconSize, type IconTone } from '@my-ds/ui';
import { useState } from 'react';
import { CodeBlock, CopyButton, DocSection, SubSection } from './DocBlocks';

const SIZES: IconSize[] = ['xs', 'sm', 'md', 'lg'];
const TONES: IconTone[] = ['linear', 'duotone'];

export function Icons() {
  const [size, setSize] = useState<IconSize>('md');
  const [tone, setTone] = useState<IconTone>('linear');

  return (
    <DocSection
      id="icons"
      title="Icons"
      description={
        <>
          Solar, Linear style: 1.5px strokes on a 24px grid, with a Line Duotone version for visual areas. {iconNames.length} icons are bundled; they inherit{' '}
          <code>currentColor</code>, so colour them from the parent.
        </>
      }
    >
      <CodeBlock
        label="Icon usage code"
        code={`import { Icon } from '@my-ds/ui';

<Icon name="search" />                       // decorative, 16px
<Icon name="info" size="md" label="Info" />  // meaningful: role="img" + accessible name
<Icon name="inbox" size="lg" tone="duotone" /> // visual areas only`}
      />

      <SubSection title="Library">
        <div className="tk-icon-sizes" role="group" aria-label="Preview size">
          {SIZES.map((s) => (
            <button key={s} type="button" className="tk-icon-size" aria-pressed={size === s} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="tk-icon-sizes" role="group" aria-label="Preview tone">
          {TONES.map((t) => (
            <button key={t} type="button" className="tk-icon-size" aria-pressed={tone === t} onClick={() => setTone(t)}>
              {t}
            </button>
          ))}
        </div>
        <ul className="tk-icons">
          {iconNames.map((name) => (
            <li key={name} className="tk-icon">
              <Icon name={name} size={size} tone={tone} />
              <code className="tk-icon__name">{name}</code>
              <CopyButton
                value={tone === 'duotone' ? `<Icon name="${name}" tone="duotone" />` : `<Icon name="${name}" />`}
                label={`${name} icon code`}
              />
            </li>
          ))}
        </ul>
      </SubSection>

      <SubSection title="Duotone: visual areas only">
        <p className="doc-body">
          <code>tone="duotone"</code> draws Solar’s Line Duotone: the same outlines with one part at{' '}
          <code>--ds-opacity-50</code>. Use it only where the icon is the picture: empty-state tiles, upload drop zones,
          file tiles and feature tiles. Buttons, fields, menus, navigation, tables, status icons and every other control
          stay Linear. EmptyState and FileSelector already do this; to make a whole area duotone, wrap it in{' '}
          <code>&lt;IconToneProvider tone="duotone"&gt;</code>. Icons Solar draws in one tone (arrows, <code>star</code>,{' '}
          <code>moon</code>…) and the derived marks (<code>check</code>, <code>close</code>…) stay Linear.
        </p>
        <EmptyState
          size="sm"
          icon={<Icon name="bell" />}
          title="No notifications"
          description="The tile draws its icon in duotone; this text and any buttons stay Linear."
        />
      </SubSection>

      <SubSection title="Adding an icon">
        <p className="doc-body">
          Find it at <a href="https://icones.js.org/collection/solar">icones.js.org/collection/solar</a>, add its name
          (without <code>-linear</code>) to <code>LINEAR</code> in <code>packages/ui/scripts/build-icons.mjs</code>, then
          run <code>pnpm --filter @my-ds/ui icons</code>. Only listed icons are bundled; each gets its Line Duotone
          version too when Solar draws one. <code>check</code>,{' '}
          <code>close</code>, <code>info</code> and <code>alert</code> are Solar’s circled glyphs with the circle removed,
          for places that need a bare mark.
        </p>
        <p className="doc-muted">Solar icon set by 480 Design, licensed CC BY 4.0.</p>
      </SubSection>
    </DocSection>
  );
}
