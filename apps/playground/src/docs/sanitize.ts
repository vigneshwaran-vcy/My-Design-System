// Defence in depth for HTML built from the repository's own Markdown (the Design system guide page).
// The file is trusted, but anyone (or any AI agent) who can edit it could slip in raw HTML; this keeps that
// from running script on the public docs site.

/** Elements that can run script, load other documents or submit data. Removed with their content. */
const BLOCKED =
  'script, style, iframe, frame, frameset, object, embed, applet, link, meta, base, form, input, button, ' +
  'textarea, select, option, svg, math, template, noscript, portal';

/** URL attributes that are checked for a script scheme. */
const URL_ATTRIBUTES = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'background', 'cite']);

/** Same rule as safeHref in @my-ds/ui: control characters are ignored by browsers, so strip them first. */
// eslint-disable-next-line no-control-regex
const isScriptUrl = (value: string) => /^(?:javascript|vbscript|data):/i.test(value.replace(/[\u0000- \u007f-\u009f]/g, ''));

/** Removes dangerous elements, every event handler, inline styles and script URLs from `root`, in place. */
export function sanitizeHtml(root: Element): void {
  root.querySelectorAll(BLOCKED).forEach((el) => el.remove());
  root.querySelectorAll('*').forEach((el) => {
    for (const { name, value } of [...el.attributes]) {
      const attr = name.toLowerCase();
      if (attr.startsWith('on') || attr === 'style' || attr === 'srcdoc' || attr === 'srcset') {
        el.removeAttribute(name);
      } else if (URL_ATTRIBUTES.has(attr) && isScriptUrl(value)) {
        el.removeAttribute(name);
      }
    }
  });
}
