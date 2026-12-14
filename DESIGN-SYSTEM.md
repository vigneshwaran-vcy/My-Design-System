# My Design System

A React + TypeScript design system for dense, professional product UI: design tokens, 50 components, and living
docs. This page is the overview: what the system is, the foundations it is built on, every component, and the rules
for using and extending it.

- **Live docs (Storybook):** <https://vigneshwaran-vcy.github.io/My-Design-System/>
- **Packages:** `@my-ds/tokens` (design tokens) and `@my-ds/ui` (React components)
- **Licence:** proprietary, see [LICENSE](LICENSE)

---

## 1. Principles

1. **Flat and premium.** Solid fills, a vivid blue accent, soft neutral shadows and a 1px ring edge (in the spirit of
   shadcn, Notion and Align UI). No gloss, sheen or glassy blur. The only exceptions are the main solid buttons
   (Primary, Delete, the status solids Positive / Warning / Lavender, and the chat send button), which keep a faint
   top sheen and a raised bevel.
2. **Calm interaction.** Nothing moves on hover or press: no lift, no shrink. Hover changes fill, edge or shadow
   only, and only where it helps. Static surfaces (accordion headers, outlined cards) stay quiet.
3. **Compact by default.** Built for data-heavy apps: 32px controls, 14px base text, 30px list rows. Size props change
   density, never the type size.
4. **Tokens only.** Every colour, size, space, radius, shadow and duration comes from a token. There are no raw values
   anywhere, including docs and demo data.
5. **One component per job.** No near-duplicates. When two components overlap, one is folded into the other
   (see [section 5](#5-usage-rules)).
6. **Accessible by construction.** Real buttons, inputs and ARIA patterns, a keyboard path for everything, visible
   focus rings, and colour never the only signal.
7. **Light and dark.** Every token has a light and a dark value; dark mode is a true neutral grey with no blue tint.

---

## 2. Getting started

```bash
npm install @my-ds/ui @my-ds/tokens react react-dom
```

Import the token variables and component styles once, at the app's entry point, tokens first:

```tsx
import '@my-ds/tokens/tokens.css';
import '@my-ds/ui/style.css';

import { Button, Input } from '@my-ds/ui';

export function SignIn() {
  return (
    <form>
      <Input label="Email" type="email" />
      <Button variant="primary">Sign in</Button>
    </form>
  );
}
```

**Theme.** With no attribute the OS preference is followed. To force one, set `data-theme` on `<html>`:

```html
<html data-theme="dark">  <!-- or "light" -->
```

**Tokens in JS.** `@my-ds/tokens` also exports the values for code that needs them:

```ts
import { tokens, vars, componentVars } from '@my-ds/tokens';

vars.color.bg.accent               // "var(--ds-color-bg-accent)"
componentVars.button['primary-bg'] // "var(--ds-button-primary-bg)"
tokens.palette.primary['600']      // the raw brand blue, e.g. for a colour swatch
```

---

## 3. Foundations

### 3.1 Colour: three token tiers

Every colour passes through three tiers. Each tier may only point at the one below it, and the build fails otherwise.

| Tier | Lives in | Example | Says |
|---|---|---|---|
| 1. Primitive | `tokens.json` → `palette` | `palette.primary.600` | *what* the colour is. The only place raw colour values exist. |
| 2. Semantic | `tokens.json` → `themes.light` / `themes.dark` | `color.bg.accent` → `--ds-color-bg-accent` | *what it is for*; differs per theme. |
| 3. Component | `components/<name>.json` | `button.primary-bg` → `--ds-button-primary-bg` | one component's colour decision; exactly one semantic reference. |

Components use only their **own** component tokens. Apps and docs pages use semantic tokens.

**Palette.** Each hue is a 50 (lightest) to 950 (darkest) ramp:

| Hue | Role |
|---|---|
| `primary` | Brand blue. 600 is the accent (white text passes AA), 700 hover, 800 pressed, 50 tint. |
| `gray` | Cool grey for the light theme. |
| `neutral` | Pure grey for the dark theme. |
| `success`, `warn`, `danger` | Status. 600 is the main shade. |
| `violet`, `pink`, `sky` | Category tones (Pill), and part of the AI gradient. |
| `fuchsia` | AI gradient only. |
| `*Alpha` | See-through versions (5–80%) for shadows, tints and glass. |

**Semantic roles.** Pick by what you are painting:

| Role | Tokens | Use |
|---|---|---|
| `bg` | canvas, page, sidebar, surface, subtle, frame, disabled, overlay, inverse, neutral.hover/active, accent.\*, danger.\*, success.\*, warn.\* | fills |
| `text` | default, muted, disabled, accent, danger, success, warn, inverse, onAccent, onDanger … | text and icons |
| `border` | default, strong, control, controlHover, focus, accent, danger, success, warn, \*Subtle | edges and rings |
| `tone` | gray, blue, green, amber, red, violet, pink, sky → `bg`, `border`, `text` | soft tinted labels (Pill) |

`border.control` / `controlHover` is the one idle and hover edge shared by every form field, checkbox and radio.

**Gradients** (`--ds-gradient-*`). Fills are kept as gradients so components can layer them, but almost all are flat.
`accent` and `danger` add the faint top sheen for Primary and Delete buttons. The **AI family** (`ai`, `aiSubtle`,
`aiText`, `aiMesh`, `aiConic` …) is the only multi-colour gradient (sky → blue → violet → fuchsia) and is used
**only for AI features**: AI buttons, tinted results, gradient text, 1px AI edges and "thinking" rings.

### 3.2 Typography

| Token | Values |
|---|---|
| Family | `sans`: Inter (system UI fallback) · `mono`: system monospace |
| Size | 2xs 11 · **xs 12** · **sm 14 (base)** · md 16 · lg 18 · xl 20 · 2xl 24 · 3xl 30 · 4xl 36 |
| Weight | regular 400 · medium 500 (buttons, labels) · semibold 600 (titles) |
| Line height | heading 1.15 (titles) · tight 1.25 (one-line UI labels) · normal 1.5 (body, descriptions) |
| Tracking | tight −0.02em (large headings) · normal 0 |

Base UI text is 14px. Only dense metadata drops to 12px.

### 3.3 Spacing, radius and borders

| Scale | Values |
|---|---|
| Space (4px base) | 1 = 4 · 2 = 8 · 3 = 12 · 4 = 16 · 6 = 24 · 8 = 32 · 12 = 48 · 16 = 64 |
| Radius | sm 4 · md 8 · control 12 · lg 16 · xl 24 · full (pills, avatars, dots) |
| Border width | thin 1 · icon 1.5 (every icon stroke) · thick 2 |

Control radius follows height: 22px → sm, 26–32px → md, 36–40px → control.

### 3.4 Sizes and density

| Element | Sizes |
|---|---|
| Buttons (`size.button`) | xs 22 · sm 26 · md 32 · lg 40 |
| Fields: inputs, dropdowns, pickers (`size.control`) | sm 26 · md 32 · lg 36 |
| Icons | xs 12 · sm 16 · md 20 · lg 24 |
| Avatars | xs 24 · sm 32 · md 40 · lg 48 · xl 64 |
| Checkbox / radio | 16 (sm 14) |
| Switch | 36 × 20 (sm 28 × 16) |
| Badge · Kbd · Pill | 16 / 20 · 20 / 22 · 26 |
| Panels (menus, popovers, toasts, modals) | xs 192 · sm 256 · md 320 · lg 384 · xl 512 · 2xl 768 |

**Rows:** list rows (menu items, options) 30 · tabs 32 (sm 26) · tree rows 26 (sm 22) · sidebar rows 32 (sm 26) ·
table cells pad 8 (sm 4), and the first and last columns 12 (sm 8).
**Surfaces pad 12–16:** Card sm 12 / md 16 / lg 24, Modal 16, Popover and Alert 12. Field label-to-control gap is 4.
Never add height with padding; pick the next size up instead.

### 3.5 Elevation and edges

A raised element's edge is a **1px ring drawn inside its shadow**, not a border. A transparent 1px border stays in
place so forced-colours (high contrast) mode still draws an edge.

| Shadow family | For |
|---|---|
| `surface` / `surfaceHover` | cards, popovers, the chat box, framed panels |
| `control` / `controlHover` / `controlPressed` | inputs and dropdown triggers |
| `flat` / `flatHover` | flat controls such as the Secondary button |
| `raised` / `pressed` | premium solid buttons |
| `overlay` | floating panels: menu, popover, modal, toast |
| `lifted`, `track`, `thumb`, `knob` | segmented controls, pill tabs, switch knob |
| `flatAccent` · `flatSuccess` · `flatWarn` · `flatDanger` · `flatViolet` (+Hover) | the coloured ring of the `secondary-*` buttons |
| `ring` / `ringDanger` | fields (shadcn style): a primary 500 (invalid: danger 600) edge plus a 2px ring |
| `focus` / `focusDanger` | the soft focus halo on buttons, links and other non-field controls |

Grouped content sits in a **frame**: `bg.frame`, padding space-3, radius xl, with inset surfaces at
`calc(xl − space-3)` so the corners stay concentric.

### 3.6 Motion, layers and opacity

| Token | Values |
|---|---|
| Duration | fast 150ms · base 250ms |
| Easing | `out` for most transitions · `spring` for panels popping in |
| Scale | pop 0.97 (panels pop in from) · mark 0.5 (checkbox / radio marks) · pulse 1.12 |
| Layers (`--ds-layer-*`) | dropdown 10 · sticky 20 · overlay 30 · modal 40 · toast 50 · tooltip 60 |
| Opacity | 20 · 30 · 40 · 50 · 70 · 80 (de-emphasised icons, the duotone icon tone, tracks, pulses) |
| Blur | md 12 |
| Breakpoints | sm 640 · md 768 · lg 1024 |

All motion respects `prefers-reduced-motion`. Never write a raw z-index or a decimal opacity.

### 3.7 Icons

- Every icon is from **Solar, Linear style** (<https://icones.js.org/collection/solar>), rendered with `<Icon name="…" />`.
- Strokes are a fixed **1.5px at every size**. Never hand-draw an icon or change its stroke in CSS.
- **Duotone is for visual areas only.** `tone="duotone"` draws Solar's Line Duotone (same outlines, one part at
  `--ds-opacity-50`). Use it where the icon is the picture: empty-state tiles, upload drop zones, file and feature
  tiles. EmptyState and FileSelector apply it themselves; `<IconToneProvider tone="duotone">` sets it for an area.
  Controls, fields, menus, navigation, tables and status icons stay Linear.
- The "more" (overflow) icon `menu-dots` is Solar's solid dots, the one non-Linear glyph: the Linear rings read as "ooo".
- Icons are decorative (`aria-hidden`) unless given a `label`.
- Only listed icons are bundled. To add one, put its Solar name in `packages/ui/scripts/build-icons.mjs` and run
  `pnpm --filter @my-ds/ui icons`.
- The Solar icon set is by 480 Design, used under CC BY 4.0.

---

## 4. Components

58 components (57 with a docs page, plus Icon on the Icons page), grouped as in the docs site. Every component supports disabled, hover and focus states, keyboard use
and ARIA, and has a story and tests. Most fields share `variant` **outline | filled** and `size` **sm | md | lg**.

### Forms

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Button** | Triggering an action. One Primary per view. Front and tail icon slots (`leadingIcon` / `trailingIcon`: an icon name or a node); with no label it is a square icon-only button, but prefer ButtonIcon for those. | primary · secondary · soft · ghost · danger · positive · warning · lavender · secondary-accent / positive / warning / danger / lavender | xs · sm · md · lg |
| **Input** | Single-line text, with built-in label, hint and error. | outline · filled | sm · md · lg |
| **Textarea** | Multi-line text; auto-resize and character count. | outline · filled | sm · md · lg |
| **Dropdown** | Picking one option from a short list (select-only combobox). | outline · filled | sm · md · lg |
| **Checkbox** | One option on/off, or several from a list. | — | sm · md |
| **Radio** (RadioGroup) | Exactly one option from a short, visible list. | — | sm · md |
| **Switch** | A setting that takes effect immediately. | — | sm · md |
| **ChatInput** | Chat and AI prompt composer: grows, sends on Enter, attachments, voice, stop while generating. | outline · filled | sm · md · lg |
| **ButtonGroup** | Related secondary buttons joined into one control; split and overflow menus. | — | sm · md · lg |
| **ButtonIcon** | Icon-only actions (settings, close, more). Always labelled. | bare · container · border · brand | xs · sm · md · lg |
| **SegmentedControl** | Mutually exclusive options with a sliding thumb (radio semantics). | neutral · accent | sm · md · lg |
| **Slider** | One value from a range. | accent · neutral | sm · md |
| **FormElement** | Wrapping any custom control with label, help and error wiring. | — | sm · md · lg |
| **FileSelector** | Picking or dropping files; lists them with size and remove. | dropzone · inline | sm · md · lg |
| **ColorPicker** | Swatches (the token palette), hex field, colour panel and screen eyedropper. | outline · filled | sm · md · lg |
| **DualListbox** | Moving options between Available and Selected lists. | outline · filled | sm · md · lg |

### Date and time

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Calendar** | A month grid for a day or a range; powers the pickers. | outline · plain | sm · md · lg |
| **Datepicker** | A typed or picked date. | outline · filled | sm · md · lg |
| **Timepicker** | A typed or picked time (24-hour "HH:mm"). | outline · filled | sm · md · lg |
| **DatetimePicker** | Date and time together as one `Date`. | outline · filled | sm · md · lg |

### Overlays

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Modal** | Blocking dialogs: confirmations and short focused tasks. | — | sm · md · lg |
| **Popover** | Non-modal panels anchored to a trigger: small forms, details. | — | — |
| **Menu** | Action menus, with keycap shortcuts, submenus and checkbox items (`checked`). `strategy="fixed"` for menus inside scrolling or clipped containers (table rows). Not for picking a value (use Dropdown). | — | — |
| **Tooltip** | Short hints on hover and focus, with an arrow; a rich variant adds a title and image. | — | — |
| **Toast** | Brief, non-blocking confirmations, with an action and a countdown. Mount `ToastProvider`, call `useToast()`. | neutral · success · warn · danger · info | — |
| **Prompt** | A message that needs an answer: destructive confirm, unsaved changes, blocking error. | info · warn · danger · success | sm · md |

### Data display

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Card** | Grouping content (`CardHeader`, `CardBody`, `CardFooter`); record rows with `CardHeader compact` and `CardDetails`. | elevated · outlined · filled · ai · plain | padding none · sm · md · lg |
| **Table** | Composable table parts (shadcn style): sort buttons, selected rows, striping, sticky header, `TableFooter` for totals, caption underneath. | — | sm · md |
| **DataTable** | A ready-made data table: filter field, Columns menu, sortable headers, row selection with count, per-row action menus, paging. Use Table for custom layouts. | — | sm · md |
| **Badge** | Static status, count or category labels. Never interactive. `ai` marks AI-generated content. | neutral · accent · success · warn · danger · outline · ai; subtle or solid | sm · md |
| **Avatar** | A person or workspace: photo or initials, status dot, `AvatarGroup`. | circle · square | xs · sm · md · lg · xl |
| **Tabs** | Switching related views. | underline · pill · folder | sm · md |
| **Kbd** | Keyboard shortcut keycaps. | — | sm · md |
| **Separator** | Dividing content, optionally with a label. | horizontal · vertical | — |
| **Pill** | Status pills, tags and selected values; removable, clickable or a link. `PillContainer` is a keyboard listbox of pills. | neutral · gray · accent · success · warn · danger · purple · pink · sky · dashed; optional dot or avatar | one size (26) |
| **DynamicIcon** | Small animated live-status glyphs (typing, trend, strength, score). | ellipsis · typing · eq · trend · strength · score · waffle | sm · md · lg |
| **Accordion** | Sections that expand and collapse (settings, FAQs). | default · framed | sm · md |
| **Tree** | Hierarchies such as folders; one selected item. | default · framed | sm · md |
| **Carousel** | One slide at a time from a short set, with optional autoplay. | default · framed | sm · md |

### Feedback

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Alert** | Inline messages tied to a page or section; `banner` for a full-width ribbon. | info · success · warn · danger · neutral | — |
| **Progress** | How far a task has come, as a bar or a ring; indeterminate when unknown. | accent · success · warn · danger; bar or circle | sm · md · lg |
| **Spinner** | Indeterminate loading inline. For buttons use their `loading` prop. | — | xs · sm · md · lg |
| **StatusIcon** | The one status mark (a solid disc and glyph) shared by Alert, Toast and Prompt. | neutral · info · success · warn · danger | xs · sm · md · lg |
| **Skeleton** | Placeholders that mirror content while it loads. | text · circle · rect | — |
| **EmptyState** | What a list, table or panel shows when empty: icon tile, title, text, action. | — | sm · md |

### Navigation

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **Breadcrumb** | Where the page sits in the hierarchy; long trails collapse. | — | — |
| **Pagination** | Moving between pages of a table or list (controlled). | — | sm · md |
| **Sidebar** | The app's left panel, built from data: workspace, search, sections, nested pages, account, icon rail. | default · floating | sm · md |
| **ProgressIndicator** | A stepper for multi-step flows. | default · framed | sm · md |

### AI

Parts for AI chat and agent flows. Compose them with **ChatInput** (composer), **Dropdown** (model picker) and
**DynamicIcon** `typing`; the playground's "AI chat example" page puts them all together.

| Component | Use it for | Variants | Sizes |
|---|---|---|---|
| **ChatMessage** | One message: user bubble on the right, assistant text with the AI mark on the left; pending (typing), streaming caret, error; slots for reasoning, sources and actions. | bubble · plain; from user · assistant · system | sm · md |
| **ChatThread** | The scrolling conversation: a `log` live region that follows new messages, `busy` while a reply streams, Jump to latest, empty slot. | plain · framed | sm · md |
| **PromptSuggestions** | Starter prompts for an empty chat (cards) and follow-ups under a reply (chips). | chip · card | sm · md |
| **MessageActions** | The icon toolbar under a message: copy, regenerate, edit, thumbs up / down, extras. | bare · framed | sm · md |
| **Reasoning** | A collapsible "Thinking…" / "Thought for 4s" disclosure for a model's reasoning. | plain · framed | sm · md |
| **AgentSteps** | A timeline of agent steps and tool calls (`AgentStep`): pending, running, done, error, skipped, with expandable input and output. | plain · framed | sm · md |
| **Citation** | Inline numbered references in an answer; `SourceCard` and `SourceList` show the sources under it. | SourceList grid · list | SourceCard sm · md |
| **ApprovalRequest** | An agent asking before it acts: tool, arguments, Deny / Approve, then the result. | ai · outlined | sm · md |

### Foundations components

| Component | Use it for |
|---|---|
| **Icon** | Rendering a bundled Solar icon at xs · sm · md · lg. |

---

## 5. Usage rules

**Buttons**
- **Primary** for the one main action in a view.
- **Secondary** for every other text action: Cancel, Back, Learn more, menu triggers with text.
- **Ghost** is neutral grey and only for small icon-only or toolbar controls (carousel arrows, pagination). Never use
  it for text actions.
- **Danger** only for destructive actions.
- Modal footers are Secondary (Cancel) then Primary. A modal with a Cancel button needs no × in the corner.

**One component per job**
- Tabs is the only tab component (underline, pill, folder). There is no separate scoped-tabs component.
- Sidebar is the only app-navigation component. There is no separate vertical navigation.
- Card covers record rows (media, linked title, actions, key/value details). There is no separate Tile.
- Dropdown picks a value; Menu runs commands. There is no separate Combobox.
- Pill is for tags, statuses and removable values; Badge is a static label or count.
- Alert, Toast and Prompt share one message style: status tint, soft status edge, the shared StatusIcon, a semibold
  title over muted text, and a quiet × close.

**Colour**
- Status colours mean status: success, warn and danger are never decoration.
- The AI gradient is only for AI features.
- Colour is never the only signal: status pills, badges and alerts always carry a word, and usually an icon.

---

## 6. Accessibility

- Components follow the WAI-ARIA patterns: menu button, select-only and editable combobox, date grid, listbox, tabs,
  tree, dialog and alert dialog, tabbed carousel.
- Everything works from the keyboard. Composite widgets (PillContainer, Tabs, Tree, Menu, Calendar) use one Tab
  stop and arrow keys inside.
- Focus is always visible on `:focus-visible`: fields get a coloured edge plus a 2px ring (`shadow.ring`), other controls a soft halo (`shadow.focus`).
- Native inputs sit under custom visuals (checkbox, radio, slider), so forms and screen readers keep working.
- Icon-only buttons require a label. Decorative icons, dots and avatars are hidden from assistive technology.
- Links passed to components drop `javascript:`, `vbscript:` and `data:` URLs.
- Animations stop under `prefers-reduced-motion`; text meets AA contrast in both themes.

---

## 7. Theming and dark mode

- Themes switch with `data-theme="light|dark"` on `<html>`; with no attribute, the OS preference is used.
- Only semantic tokens change between themes. Components never need theme-specific CSS.
- Dark mode is a true neutral: page neutral 950, surfaces and sidebar 900, hover fills 800, pressed 700, borders
  800 / 700, text 50 with muted 400.
- To rebrand, change primitives or semantic references in `packages/tokens/tokens.json` and rebuild. Component tokens
  follow automatically.

---

## 8. Contributing

### Repo layout

```
packages/tokens/   tokens.json (primitive + semantic) + components/<name>.json → dist/tokens.css + dist/index.js
packages/ui/       React components, one folder each: Component.tsx, .css, .stories.tsx, .test.tsx, index.ts
apps/playground/   Living docs site (every token and component), Vite
apps/docs/         Storybook
.github/workflows/ ci.yml (tests), deploy.yml (Storybook → GitHub Pages), publish.yml (packages, on a v* tag)
```

### Commands

```bash
pnpm install
pnpm dev          # playground → http://localhost:5173
pnpm storybook    # Storybook  → http://localhost:6006
pnpm test         # token guardrails + component tests
pnpm typecheck
pnpm build
```

### Adding a component

1. Create `packages/ui/src/components/<Name>/` with `<Name>.tsx`, `<Name>.css`, `<Name>.stories.tsx`,
   `<Name>.test.tsx` and `index.ts`.
2. Class names: `ds-<name>`, modifiers `ds-<name>--<variant>`, parts `ds-<name>__<part>`.
3. Use `forwardRef`, spread rest props, give it `variant` and `size` props (only the ones it needs) and a visible
   `:focus-visible` ring.
4. Colours: add `packages/tokens/components/<name>.json`, one semantic reference per token, and use
   `var(--ds-<name>-…)`. Missing colour? Add the primitive, then the semantic token, then the component token.
5. Export it from `packages/ui/src/index.ts`, and add a docs page in the playground.

### Guardrails (enforced by tests)

The test suite fails if component CSS contains:
- a hex, rgb or hsl colour, or a px, rem, em, ms or s literal;
- a viewport unit, a z-index of 2 or more, or a decimal opacity or scale;
- an undefined `--ds-*` variable, a semantic or palette token used directly, or another component's tokens.

It also fails if any component token is left unused. The token build fails on a raw colour in a theme, a component
token that is not exactly one semantic reference, mismatched light and dark keys, or a name collision.

### Releasing

Keep iterating on `main`; pushing never publishes. After a user-facing change, run `pnpm changeset`. To release, run
`pnpm version-packages`, commit, then push a `v<version>` tag. The full steps are in [README.md](README.md).
