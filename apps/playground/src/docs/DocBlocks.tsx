import { Button, Icon, Modal } from '@my-ds/ui';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { buildAiGuide, guideFileName } from './aiGuide';

/**
 * The docs site shows one page at a time. A parent that renders several sections (Foundations)
 * provides this to say which of them are on screen; without a provider every section shows.
 */
export const SectionVisibility = createContext<(id: string) => boolean>(() => true);

export function DocSection({ id, title, description, children }: {
  id: string;
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  const visible = useContext(SectionVisibility);
  const sectionRef = useRef<HTMLElement>(null);
  if (!visible(id)) return null;
  return (
    <section ref={sectionRef} id={id} className="doc-section" aria-labelledby={`${id}-title`}>
      <header className="doc-section__header">
        <div className="doc-section__title-row">
          <h2 id={`${id}-title`} className="doc-section__title">{title}</h2>
          <AiGuideButton title={title} sectionRef={sectionRef} />
        </div>
        {description && <p className="doc-lead">{description}</p>}
      </header>
      {children}
    </section>
  );
}

/**
 * "AI guide": the page as Markdown for AI coding assistants (built from the rendered page, so it never drifts),
 * to copy into a prompt or download as `<name>.ai.md`.
 */
function AiGuideButton({ title, sectionRef }: { title: string; sectionRef: RefObject<HTMLElement> }) {
  const [markdown, setMarkdown] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(t);
  }, [copied]);

  const open = () => sectionRef.current && setMarkdown(buildAiGuide(sectionRef.current));
  const download = () => {
    if (!markdown) return;
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = guideFileName(title);
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="doc-ai-guide">
      <Button variant="secondary" size="sm" leadingIcon={<Icon name="magic-stick-3" />} onClick={open}>
        AI guide
      </Button>
      <Modal
        open={markdown !== null}
        onClose={() => setMarkdown(null)}
        size="lg"
        // The footer has no Cancel, so keep the × as the visible way out.
        showClose
        title={`${title}: guide for AI`}
        description="Markdown for AI coding assistants: when to use it, rules, examples, props and accessibility. Paste it into a prompt or save it next to your code."
        footer={
          <>
            <Button variant="secondary" leadingIcon={<Icon name="download" />} onClick={download}>
              Download .md
            </Button>
            <Button
              variant="primary"
              leadingIcon={<Icon name={copied ? 'check' : 'copy'} />}
              onClick={() => markdown && navigator.clipboard?.writeText(markdown).then(() => setCopied(true))}
            >
              <span aria-live="polite">{copied ? 'Copied' : 'Copy markdown'}</span>
            </Button>
          </>
        }
      >
        {/* Focusable so keyboard users can scroll it (WCAG 2.1.1). */}
        <pre className="doc-ai-guide__markdown" tabIndex={0} role="region" aria-label={`${title} AI guide in Markdown`}>
          <code>{markdown}</code>
        </pre>
      </Modal>
    </div>
  );
}

export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="doc-sub">
      <h3 className="doc-sub__title">{title}</h3>
      {children}
    </div>
  );
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1200);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={copied ? `Copied ${label}` : `Copy ${label}`}
      onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </Button>
  );
}

export function CodeBlock({ code, label = 'code' }: { code: string; label?: string }) {
  return (
    <div className="doc-code">
      {/* Focusable so keyboard users can scroll long lines (WCAG 2.1.1). */}
      <pre tabIndex={0} role="region" aria-label={`${label} example`}>
        <code>{code}</code>
      </pre>
      <div className="doc-code__copy">
        <CopyButton value={code} label={label} />
      </div>
    </div>
  );
}

export function Example({ title, code, children }: { title: string; code?: string; children: ReactNode }) {
  return (
    <figure className="doc-example">
      <figcaption className="doc-example__title">{title}</figcaption>
      <div className="doc-example__preview">{children}</div>
      {code && <CodeBlock code={code} label={`${title} example`} />}
    </figure>
  );
}

export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export function PropsTable({ caption, rows }: { caption: string; rows: PropRow[] }) {
  return (
    <div className="doc-table-wrap">
      <table className="doc-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Prop</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row"><code>{row.name}</code></th>
              <td><code className="doc-type">{row.type}</code></td>
              <td>{row.default ? <code>{row.default}</code> : '—'}</td>
              <td>{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Checklist({ items }: { items: ReactNode[] }) {
  return (
    <ul className="doc-checklist">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
