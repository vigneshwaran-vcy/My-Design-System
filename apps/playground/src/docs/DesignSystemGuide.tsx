import { marked } from 'marked';
import { useMemo, type MouseEvent } from 'react';
// The guide is the repository's own DESIGN-SYSTEM.md, so this page always matches the file.
import source from '../../../../DESIGN-SYSTEM.md?raw';
import { DocSection } from './DocBlocks';
import { sanitizeHtml } from './sanitize';

const REPO = 'https://github.com/vigneshwaran-vcy/My-Design-System/blob/main/';
const ID_PREFIX = 'guide-';

/** GitHub-style heading slug: "5. Usage rules" → "5-usage-rules", so the file's own #links resolve. */
const slug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-');

/**
 * Markdown → HTML, then adapted to this site: heading ids for the in-page links (the site routes on the hash,
 * so they scroll instead), repo-relative links point at GitHub, and tables and code use the docs styles.
 */
function render(markdown: string): string {
  // The page supplies its own title, so the file's top-level heading is dropped.
  const body = markdown.replace(/^# .*\n/, '');
  const doc = new DOMParser().parseFromString(`<div>${marked.parse(body, { async: false })}</div>`, 'text/html');
  const root = doc.body.firstElementChild as HTMLElement;
  sanitizeHtml(root);

  root.querySelectorAll('h2, h3, h4').forEach((h) => {
    h.id = ID_PREFIX + slug(h.textContent ?? '');
  });
  root.querySelectorAll('a').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    if (!href) return;
    if (href.startsWith('#')) {
      a.dataset.anchor = ID_PREFIX + href.slice(1);
    } else {
      if (!/^[a-z]+:/i.test(href)) a.setAttribute('href', REPO + href);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
  root.querySelectorAll('table').forEach((table) => {
    const wrap = doc.createElement('div');
    wrap.className = 'doc-table-wrap';
    table.className = 'doc-table';
    table.replaceWith(wrap);
    wrap.append(table);
  });
  root.querySelectorAll('pre').forEach((pre) => {
    const wrap = doc.createElement('div');
    wrap.className = 'doc-code';
    pre.setAttribute('tabindex', '0');
    pre.setAttribute('aria-label', 'Code example');
    pre.replaceWith(wrap);
    wrap.append(pre);
  });
  return root.innerHTML;
}

export function DesignSystemGuide() {
  const html = useMemo(() => render(source), []);

  // In-page links scroll to their heading instead of changing the routed hash.
  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[data-anchor]');
    if (!link) return;
    event.preventDefault();
    document.getElementById(link.dataset.anchor ?? '')?.scrollIntoView({ block: 'start' });
  };

  return (
    <DocSection id="guide" title="Design system guide">
      {/* The repository's own Markdown file, bundled with the site and sanitised in render(). */}
      <div className="doc-guide" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
    </DocSection>
  );
}
