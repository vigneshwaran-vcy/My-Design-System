// Builds a Markdown guide for AI coding assistants from a rendered docs page, so the guide always matches the page.
// The page's own content (lead, import, examples' code, props, accessibility) is read from the DOM; the component's
// catalogue row and usage rules come from the repository's DESIGN-SYSTEM.md.
import designSystem from '../../../../DESIGN-SYSTEM.md?raw';

/** Elements that only exist for people looking at the page: live previews, buttons, icons. */
const SKIP =
  '.doc-example__preview, .doc-code__copy, .doc-ai-guide, button, svg, input, select, textarea, [aria-hidden="true"], ' +
  // Live design-system components shown as demos (an EmptyState, a Card…), not documentation.
  '[class^="ds-"], [class*=" ds-"]';

const clean = (text: string) => text.replace(/\s+/g, ' ').trim();
const cell = (text: string) => clean(text).replace(/\|/g, '\\|') || ' ';

/** Inline Markdown: text with `code`, **bold** and [links]. */
function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (!(node instanceof HTMLElement) || node.matches(SKIP)) return '';
  const inner = [...node.childNodes].map(inline).join('');
  switch (node.tagName) {
    case 'CODE':
      return inner.trim() ? `\`${inner.trim()}\`` : '';
    case 'STRONG':
    case 'B':
      return inner.trim() ? `**${inner.trim()}**` : '';
    case 'A': {
      const href = node.getAttribute('href') ?? '';
      return href && !href.startsWith('#') ? `[${clean(inner)}](${href})` : inner;
    }
    case 'BR':
      return ' ';
    default:
      return inner;
  }
}

/**
 * One list item. Prose items ("Renders as a <span>; …") stay as written; items built from separate pieces (a token
 * row: name, variable, value) get " · " between the pieces instead of running together.
 */
function itemText(li: Element): string {
  const hasText = [...li.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
  if (hasText || li.querySelector('p')) return clean(inline(li));
  const parts: string[] = [];
  const walk = (el: Element) => {
    for (const child of el.children) {
      if (!(child instanceof HTMLElement) || child.matches(SKIP)) continue;
      const own = [...child.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (own || !child.children.length || ['CODE', 'A', 'STRONG', 'B'].includes(child.tagName)) {
        const text = clean(inline(child));
        if (text) parts.push(text);
      } else walk(child);
    }
  };
  walk(li);
  return parts.join(' · ');
}

function table(el: HTMLTableElement): string {
  const rows = [...el.rows].map((row) => [...row.cells].map((c) => cell(inline(c))));
  if (!rows.length) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const pad = (r: string[]) => [...r, ...Array(width - r.length).fill(' ')];
  const [head, ...body] = rows;
  const lines = [
    `| ${pad(head).join(' | ')} |`,
    `|${' --- |'.repeat(width)}`,
    ...body.map((r) => `| ${pad(r).join(' | ')} |`),
  ];
  const caption = el.caption ? `_${clean(el.caption.textContent ?? '')}_\n\n` : '';
  return caption + lines.join('\n');
}

/** Block Markdown for one element. */
function block(el: Element): string {
  if (!(el instanceof HTMLElement) || el.matches(SKIP)) return '';
  switch (el.tagName) {
    case 'H2':
      return `# ${clean(el.textContent ?? '')}`;
    case 'H3':
      return `## ${clean(el.textContent ?? '')}`;
    case 'H4':
      return `### ${clean(el.textContent ?? '')}`;
    case 'FIGCAPTION':
      return `### ${clean(el.textContent ?? '')}`;
    case 'PRE': {
      const code = (el.textContent ?? '').replace(/\s+$/, '');
      return code ? '```tsx\n' + code + '\n```' : '';
    }
    case 'TABLE':
      return table(el as HTMLTableElement);
    case 'UL':
    case 'OL':
      return [...el.children]
        .map((li, i) => `${el.tagName === 'OL' ? `${i + 1}.` : '-'} ${itemText(li)}`)
        .filter((line) => !/^(-|\d+\.)\s*$/.test(line))
        .join('\n');
    case 'P':
    case 'CAPTION': {
      const text = clean(inline(el));
      return text;
    }
    default: {
      // Containers: keep walking. A leaf with only text (a label, a cell outside a table) becomes a paragraph.
      const children = [...el.children];
      if (!children.length) return clean(inline(el));
      return children.map(block).filter(Boolean).join('\n\n');
    }
  }
}

const normalise = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

/** The component's row in DESIGN-SYSTEM.md §4 ("| **Badge** | when to use | variants | sizes |"). */
function catalogueRow(title: string): string | undefined {
  const key = normalise(title);
  for (const line of designSystem.split('\n')) {
    const m = line.match(/^\|\s*\*\*([^*]+)\*\*\s*\|(.*)\|\s*$/);
    if (!m || normalise(m[1]) !== key) continue;
    const [use, variants, sizes] = m[2].split('|').map((s) => s.trim());
    return [
      `- **Use it for:** ${use}`,
      variants && variants !== '—' ? `- **Variants:** ${variants}` : '',
      sizes && sizes !== '—' ? `- **Sizes:** ${sizes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return undefined;
}

/**
 * Usage rules from DESIGN-SYSTEM.md §5: every bullet of a group named after the component ("**Buttons**"), plus
 * any other bullet that names it.
 */
function usageRules(title: string): string[] {
  const section = designSystem.split(/^## 5\. .*$/m)[1]?.split(/^## 6\. /m)[0] ?? '';
  const name = new RegExp(`\\b${title.replace(/[^\w ]/g, '').replace(/\s+/g, '\\s*')}s?\\b`, 'i');
  const rules: string[] = [];
  let groupMatches = false;
  for (const chunk of section.split(/\n(?=- |\*\*)/)) {
    const text = chunk.replace(/\s*-{3,}\s*$/, '').replace(/\s+/g, ' ').trim();
    const heading = text.match(/^\*\*([^*]+)\*\*$/);
    if (heading) groupMatches = name.test(heading[1]);
    else if (text.startsWith('- ') && (groupMatches || name.test(text))) rules.push(text);
  }
  return rules;
}

const GLOBAL_RULES = [
  "Import every component from `@my-ds/ui` and load `@my-ds/tokens/tokens.css` once. Don't rebuild a component that already exists.",
  'Use only the props, variants and sizes listed here. Never restyle a component with `className` or `style` overrides.',
  'Colours, spacing, radius, type, shadows and motion come only from `--ds-*` tokens: no raw hex/rgb/named colours, px or ms in app code.',
  'Icons: `<Icon name="…" />` (Solar Linear). `tone="duotone"` only in visual areas (empty states, drop zones, feature tiles).',
  'Buttons: Primary for the one main action, Secondary for every other text action, Ghost only for small icon-only controls.',
  'Keep the accessibility contract below: visible labels (or `hideLabel` plus a label), keyboard support, and never colour as the only signal.',
];

/** The full Markdown guide for one docs section. */
export function buildAiGuide(section: HTMLElement): string {
  const title = clean(section.querySelector('h2')?.textContent ?? 'Component');
  const lead = section.querySelector('.doc-lead');
  const body = [...section.children]
    .filter((el) => !el.matches('header'))
    .map((el) => (el.matches('.doc-code') ? `## Import\n\n${block(el)}` : block(el)))
    .filter(Boolean)
    .join('\n\n');
  const row = catalogueRow(title);
  const rules = usageRules(title);

  return [
    `# ${title}: guide for AI`,
    `> How to use **${title}** from My Design System (\`@my-ds/ui\`). Generated from the live docs page; follow it exactly.`,
    lead ? clean(inline(lead)) : '',
    row ? `## When to use\n\n${row}` : '',
    rules.length ? `## Usage rules\n\n${rules.join('\n')}` : '',
    `## System rules\n\n${GLOBAL_RULES.map((r) => `- ${r}`).join('\n')}`,
    body.replace(/^# .*\n*/, ''),
  ]
    .filter(Boolean)
    .join('\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .concat('\n');
}

/** "Data table" → "data-table.ai.md" */
export const guideFileName = (title: string) => `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.ai.md`;
