// Generates src/components/Icon/icons.generated.ts from the Solar icon set (@iconify-json/solar), plus a few
// Lucide keycap glyphs vendored in lucide-keys.json (see KEYS_LUCIDE).
// Only the icons listed here are bundled. All use Solar's Linear style (1.5px strokes on a 24px grid).
// Add a name below, then run `pnpm --filter @my-ds/ui icons`.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const solar = JSON.parse(readFileSync(require.resolve('@iconify-json/solar/icons.json'), 'utf8'));

/** Solar Linear icons used as-is. Key = our name, value = Solar name without the "-linear" suffix. */
const LINEAR = {
  'alt-arrow-down': 'alt-arrow-down',
  'alt-arrow-up': 'alt-arrow-up',
  'alt-arrow-left': 'alt-arrow-left',
  'alt-arrow-right': 'alt-arrow-right',
  'double-alt-arrow-left': 'double-alt-arrow-left',
  'double-alt-arrow-right': 'double-alt-arrow-right',
  'arrow-up': 'arrow-up',
  'sort-vertical': 'sort-vertical',
  'info-circle': 'info-circle',
  'check-circle': 'check-circle',
  'danger-circle': 'danger-circle',
  'danger-triangle': 'danger-triangle',
  'close-circle': 'close-circle',
  'round-arrow-right-up': 'round-arrow-right-up',
  'pie-chart-2': 'pie-chart-2',
  stop: 'stop',
  user: 'user',
  home: 'home-2',
  folder: 'folder',
  inbox: 'inbox',
  search: 'magnifer',
  sun: 'sun-2',
  moon: 'moon',
  stars: 'stars',
  'arrow-right': 'arrow-right',
  'arrow-right-up': 'arrow-right-up',
  star: 'star',
  flag: 'flag',
  widget: 'widget',
  list: 'list',
  'sort-by-time': 'sort-by-time',
  pen: 'pen',
  copy: 'copy',
  link: 'link',
  trash: 'trash-bin-minimalistic',
  'menu-dots': 'menu-dots',
  'calendar': 'calendar',
  'calendar-mark': 'calendar-mark',
  'clock-circle': 'clock-circle',
  'upload': 'upload',
  'cloud-upload': 'cloud-upload',
  'file': 'file',
  'file-text': 'file-text',
  'document': 'document',
  'paperclip': 'paperclip',
  'pipette': 'pipette',
  'eye': 'eye',
  'eye-closed': 'eye-closed',
  'add-square': 'add-square',
  'menu-dots-circle': 'menu-dots-circle',
  'hamburger-menu': 'hamburger-menu',
  'sidebar-minimalistic': 'sidebar-minimalistic',
  'widget-2': 'widget-2',
  'settings': 'settings',
  'bell': 'bell',
  'user-rounded': 'user-rounded',
  'users-group-rounded': 'users-group-rounded',
  'folder-open': 'folder-open',
  'chart-2': 'chart-2',
  'graph-up': 'graph-up',
  'graph-down': 'graph-down',
  'arrow-down': 'arrow-down',
  'arrow-left': 'arrow-left',
  'refresh': 'refresh',
  'play': 'play',
  'pause': 'pause',
  'filter': 'filter',
  'tag': 'tag',
  'lightbulb': 'lightbulb',
  'question-circle': 'question-circle',
  'magic-stick-3': 'magic-stick-3',
  'bolt': 'bolt',
  'shield-check': 'shield-check',
  'lock-keyhole': 'lock-keyhole',
  'chat-round': 'chat-round',
  'letter': 'letter',
  'phone': 'phone',
  'map-point': 'map-point',
  'global': 'global',
  'download': 'download',
  'export': 'export',
  'gallery': 'gallery',
  'heart': 'heart',
  'bookmark': 'bookmark',
  'share': 'share',
  'cart': 'cart',
  'wallet': 'wallet',
  'case': 'case',
  'crown': 'crown',
  checklist: 'checklist-minimalistic',
  microphone: 'microphone',
  'document-text': 'document-text',
  notebook: 'notebook',
  target: 'target',
  rocket: 'rocket',
  archive: 'archive',
  logout: 'logout-2',
  'pen-new-square': 'pen-new-square',
  hashtag: 'hashtag',
  code: 'code',
  layers: 'layers',
  palette: 'pallete-2',
};

/**
 * Solar has no bare check / close / info / alert glyphs, only circled ones. These are Solar's own
 * glyphs with the outer circle removed and scaled up about the centre; stroke widths and dots are
 * scaled back so they still render at Solar's 1.5px.
 */
const DERIVED = {
  check: { from: 'check-circle', scale: 2 },
  close: { from: 'close-circle', scale: 2.4 },
  info: { from: 'info-circle', scale: 1.6 },
  alert: { from: 'danger-circle', scale: 1.6 },
  add: { from: 'add-circle', scale: 2 },
  minus: { from: 'minus-circle', scale: 2 },
};

const bodyOf = (name) => {
  const icon = solar.icons[`${name}-linear`];
  if (!icon) throw new Error(`Solar has no icon "${name}-linear"`);
  return icon.body;
};

const round = (n) => Number(n.toFixed(4));
function derive({ from, scale }) {
  const inner = bodyOf(from)
    .replace(/<circle cx="12" cy="12" r="10"[^>]*\/>/, '')
    .replace(/stroke-width="1\.5"/g, `stroke-width="${round(1.5 / scale)}"`)
    .replace(/(<circle[^>]*\br=")1(")/g, `$1${round(1 / scale)}$2`);
  if (inner === bodyOf(from)) throw new Error(`Could not strip the circle from ${from}`);
  return `<g transform="translate(12 12) scale(${scale}) translate(-12 -12)">${inner}</g>`;
}

/**
 * Keycap glyphs for Kbd. Solar has command, backspace and arrows; it has no shift, option, control, return, tab
 * or space, so those come from Lucide (ISC, https://lucide.dev), vendored in lucide-keys.json. Every glyph is
 * redrawn at a 2px stroke so all of them weigh the same at 12px, matching the keycap letters.
 */
const KEYS_SOLAR = {
  'key-command': 'command',
  'key-backspace': 'backspace',
  'key-arrow-up': 'arrow-up',
  'key-arrow-down': 'arrow-down',
  'key-arrow-left': 'arrow-left',
  'key-arrow-right': 'arrow-right',
};
const KEYS_LUCIDE = {
  'key-shift': 'arrow-big-up',
  'key-option': 'option',
  'key-control': 'chevron-up',
  'key-return': 'corner-down-left',
  'key-tab': 'arrow-right-to-line',
  'key-space': 'space',
};
const lucide = JSON.parse(readFileSync(new URL('./lucide-keys.json', import.meta.url), 'utf8'));
const keyStroke = (body) => body.replace(/stroke-width="[\d.]+"/g, 'stroke-width="2"');
const keyBodyOf = (name) => {
  const body = lucide.icons[name];
  if (!body) throw new Error(`lucide-keys.json has no "${name}"`);
  return body;
};

const icons = {
  ...Object.fromEntries(Object.entries(LINEAR).map(([key, name]) => [key, bodyOf(name)])),
  ...Object.fromEntries(Object.entries(DERIVED).map(([key, spec]) => [key, derive(spec)])),
  ...Object.fromEntries(Object.entries(KEYS_SOLAR).map(([key, name]) => [key, keyStroke(bodyOf(name))])),
  ...Object.fromEntries(Object.entries(KEYS_LUCIDE).map(([key, name]) => [key, keyStroke(keyBodyOf(name))])),
};
const sorted = Object.fromEntries(Object.entries(icons).sort(([a], [b]) => a.localeCompare(b)));

const out = `// Generated by scripts/build-icons.mjs from Solar (Linear) — do not edit by hand.
// Solar icon set by 480 Design, CC BY 4.0: https://icones.js.org/collection/solar
// key-shift/option/control/return/tab/space are from Lucide, ISC: https://lucide.dev
export const icons = ${JSON.stringify(sorted, null, 2)} as const;

export type IconName = keyof typeof icons;
`;
writeFileSync(new URL('../src/components/Icon/icons.generated.ts', import.meta.url), out);
console.log(`icons.generated.ts: ${Object.keys(sorted).length} Solar Linear icons`);
