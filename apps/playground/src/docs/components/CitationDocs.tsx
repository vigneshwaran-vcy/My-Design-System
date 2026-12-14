import { Citation, SourceCard, SourceList } from '@my-ds/ui';
import { Checklist, CodeBlock, DocSection, Example, PropsTable, SubSection } from '../DocBlocks';

const prose = { margin: 0, maxWidth: 'var(--ds-size-panel-xl)', fontSize: 'var(--ds-font-size-sm)', lineHeight: 'var(--ds-font-line-height-normal)' } as const;
const full = { width: '100%' } as const;

export function CitationDocs() {
  return (
    <DocSection
      id="citation"
      title="Citation"
      description="Where an AI answer got its facts. Citation is the small numbered reference inside the text; SourceCard shows one source with its site and an excerpt; SourceList groups the cards under the answer."
    >
      <CodeBlock label="Citation import" code={`import { Citation, SourceCard, SourceList } from '@my-ds/ui';`} />

      <SubSection title="Examples">
        <Example
          title="Inline citations"
          code={`<p>
  Revenue grew 12% on the quarter
  <Citation index={1} title="Acme Q3 2026 results" href="https://example.com/q3" />,
  led by the enterprise plan
  <Citation index={2} title="Investor letter" href="https://investors.example.org/letter" />.
</p>`}
        >
          <p style={prose}>
            Revenue grew 12% on the quarter
            <Citation index={1} title="Acme Q3 2026 results" href="https://example.com/q3" />, led by the enterprise plan
            <Citation index={2} title="Investor letter" href="https://investors.example.org/letter" />.
          </p>
        </Example>

        <Example
          title="Citations that point at their source cards"
          code={`<p>
  Churn held at 2% <Citation index={1} title="Retention dashboard" targetId="src-churn" />.
</p>
<SourceList>
  <SourceCard id="src-churn" index={1} title="Retention dashboard" source="Internal · Looker" />
</SourceList>`}
        >
          <div style={{ ...full, display: 'flex', flexDirection: 'column', gap: 'var(--ds-space-3)' }}>
            <p style={prose}>
              Churn held at 2% <Citation index={1} title="Retention dashboard" targetId="docs-src-churn" />.
            </p>
            <SourceList>
              <SourceCard id="docs-src-churn" index={1} title="Retention dashboard" source="Internal · Looker" snippet="Monthly logo churn, last 12 months." />
            </SourceList>
          </div>
        </Example>

        <Example
          title="Source list"
          code={`<SourceList>
  <SourceCard index={1} title="Acme Q3 2026 results" href="https://example.com/q3" snippet="Revenue rose 12%…" />
  <SourceCard index={2} title="Investor letter" href="https://investors.example.org/letter" />
  <SourceCard index={3} title="Market overview" href="https://news.example.net/market" />
</SourceList>`}
        >
          <div style={full}>
            <SourceList>
              <SourceCard index={1} title="Acme Q3 2026 results" href="https://example.com/q3" snippet="Revenue rose 12% to $48M, with the enterprise plan up 30%." />
              <SourceCard index={2} title="Investor letter" href="https://investors.example.org/letter" snippet="We expect enterprise to keep leading growth next year." />
              <SourceCard index={3} title="Market overview" href="https://news.example.net/market" />
            </SourceList>
          </div>
        </Example>

        <Example title="Compact list" code={`<SourceList variant="list">
  <SourceCard size="sm" index={1} title="Acme Q3 2026 results" href="…" />
</SourceList>`}>
          <div style={{ width: '100%', maxWidth: 'var(--ds-size-panel-md)' }}>
            <SourceList variant="list">
              <SourceCard size="sm" index={1} title="Acme Q3 2026 results" href="https://example.com/q3" />
              <SourceCard size="sm" index={2} title="Investor letter" href="https://investors.example.org/letter" />
            </SourceList>
          </div>
        </Example>
      </SubSection>

      <SubSection title="Props">
        <PropsTable
          caption="Citation props (plus native attributes of the <a>)"
          rows={[
            { name: 'index', type: 'number', description: 'The reference number shown in the text.' },
            { name: 'title', type: 'string', description: 'Source title: part of the accessible name and the tooltip.' },
            { name: 'href', type: 'string', description: 'The source URL; opens in a new tab. javascript:, vbscript: and data: URLs are dropped.' },
            { name: 'targetId', type: 'string', description: 'Without href: the id of a SourceCard on the page; clicking scrolls to and focuses it.' },
            { name: 'source', type: 'string', default: 'host of href', description: 'Publisher or domain shown in the tooltip.' },
            { name: 'showTip', type: 'boolean', default: 'true', description: 'Tooltip with title and source on hover and focus.' },
          ]}
        />
        <PropsTable
          caption="SourceCard props (plus native attributes of the <a>)"
          rows={[
            { name: 'index', type: 'number', description: 'Matches the inline Citation.' },
            { name: 'title', type: 'string', description: 'Source title, up to two lines.' },
            { name: 'href', type: 'string', description: 'Opens the source in a new tab. Without it the card is a focus target only.' },
            { name: 'source', type: 'string', default: 'host of href', description: 'Publisher or domain.' },
            { name: 'snippet', type: 'ReactNode', description: 'Short excerpt, up to two lines (md only).' },
            { name: 'icon', type: 'ReactNode', default: 'globe', description: 'Site icon, e.g. a favicon <img alt="">.' },
            { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'sm drops the snippet and tightens padding.' },
          ]}
        />
        <PropsTable
          caption="SourceList props (plus native attributes of the <div>)"
          rows={[
            { name: 'label', type: 'string', default: "'Sources'", description: 'Caption and accessible name of the list.' },
            { name: 'showLabel', type: 'boolean', default: 'true', description: 'Shows the caption above the cards.' },
            { name: 'variant', type: "'grid' | 'list'", default: "'grid'", description: 'grid: cards side by side, wrapping. list: one per row.' },
          ]}
        />
      </SubSection>

      <SubSection title="Usage">
        <Checklist
          items={[
            'Number citations in the order they first appear and reuse the number when a source is cited again.',
            'Put the SourceList in the ChatMessage footer. Show three or four cards; collapse the rest behind a "More sources" button.',
            'Use the real title of the page or document, not the URL.',
          ]}
        />
      </SubSection>

      <SubSection title="Accessibility">
        <Checklist
          items={[
            'A citation is a link named "Source 1: Title", so it makes sense when links are listed out of context; external ones add "(opens in a new tab)".',
            'The small number chip has a 24px hit area (2.5.8). The tooltip appears on focus too and closes with Escape.',
            'SourceCards are links named by their number, site, title and excerpt; the list is a named <ul>.',
            'When a citation points at a card, focus moves to the card, not just the scroll position.',
          ]}
        />
      </SubSection>
    </DocSection>
  );
}
