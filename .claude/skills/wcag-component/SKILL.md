---
name: wcag-component
description: WCAG 2.2 AA checklist and workflow for creating a new component or changing an existing one in my-design-system (packages/ui). Covers semantics and WAI-ARIA patterns, keyboard and focus, accessible names, states, contrast in both themes, target size, motion, forced-colors, forms and errors, live regions, and the tests every component must carry. Use whenever adding a component, adding a variant/size/state/prop to one, restyling one, or reviewing a component for accessibility, even if the request does not mention WCAG or a11y.
---

# WCAG 2.2 AA for components

Target: **WCAG 2.2 Level AA** in **both light and dark themes**, at every `size`, in every `variant` and state.
This skill sits on top of `CLAUDE.md` and `DESIGN-SYSTEM.md` §6; where they already set a rule (tokens only,
`:focus-visible` ring, transparent border for forced-colors), follow it — this file says what WCAG adds and how to prove it.

## Workflow

1. **Pick the pattern before writing markup.** Find the matching WAI-ARIA APG pattern in
   [references/patterns.md](references/patterns.md) (roles, states, keyboard map). If no pattern fits, use a native
   element. If an existing component already implements the pattern (Menu, Tabs, Tree, Dropdown, Modal…), compose it
   instead of re-building the behaviour.
2. **Build** following the checklist below.
3. **Test**: add the a11y tests from "Tests" to `<Name>.test.tsx`; run `pnpm test` and `pnpm typecheck`.
4. **Verify in Storybook** (`pnpm storybook`): the a11y panel (`@storybook/addon-a11y`, axe) must show no violations
   for every story, in light and dark. Tab through each story with the keyboard only.
5. **Report** in the wrap-up which criteria were checked by test, which by axe, and which by hand (contrast numbers,
   200% zoom, forced-colors). Never claim "WCAG compliant" for anything not checked.

When changing an existing component, re-run the whole checklist for the parts you touched, and keep every existing
a11y test passing — never delete one to make a change pass.

## Checklist

### 1. Semantics — 1.3.1 Info and Relationships, 4.1.2 Name, Role, Value
- Native first: `<button type="button">`, `<a href>`, `<input>`, `<select>`, `<dialog>`-like behaviour via Modal.
  A `div` with `onClick` is never acceptable.
- Links navigate, buttons act. A clickable Pill/Card that navigates renders `<a>`; one that acts renders `<button>`.
- ARIA only when native can't express it, and then the full pattern: role **and** required states **and** keyboard.
  No role without its keyboard behaviour.
- Headings inside components (Card title, Modal title, EmptyState) take a `headingLevel`/`as` prop rather than a fixed
  `h2`, so pages keep a correct outline.
- Groups of related controls (Radio, Checkbox group, ButtonGroup, SegmentedControl) get `role="group"`/`radiogroup`
  or `<fieldset>` + `<legend>`, named by their label.
- Lists of things render as lists (`ul/li`, `role="list"` when styling strips semantics in Safari).

### 2. Accessible name and description — 2.4.6, 2.5.3 Label in Name, 3.3.2 Labels or Instructions
- Every interactive element has a name. Visible label wins; `aria-label` only when there is no visible text.
- Icon-only controls (ButtonIcon, Ghost buttons, close ×, Carousel arrows) **require** a `label` prop (type it as
  required). The `Icon` inside stays `aria-hidden`.
- **Label in name**: if a control shows text, its accessible name must contain that text, starting with it
  (no `aria-label="Close dialog"` on a button that reads "Dismiss").
- Hints and helper text are wired with `aria-describedby`, errors too (see §8). Use `useId()` for ids — never
  hard-coded ids.
- `hideLabel` props hide visually (a visually-hidden class), never with `display:none` or by dropping the label.

### 3. Keyboard — 2.1.1 Keyboard, 2.1.2 No Keyboard Trap, 2.4.3 Focus Order
- Everything a pointer can do, the keyboard can do (incl. drag in Slider, DualListbox, Carousel; remove on Pill).
- Composite widgets (Tabs, Menu, Tree, Listbox, Calendar, PillContainer, Toolbar) = **one Tab stop + arrow keys**
  (roving `tabIndex` or `aria-activedescendant`). Follow the key map in `references/patterns.md` exactly,
  including Home/End and type-ahead where the pattern lists them.
- `Escape` closes any popup (Menu, Popover, Dropdown, Tooltip, Modal, Datepicker) and returns focus to the trigger.
- Modal traps focus while open and only then; every other popup lets Tab leave (and closes on leave if transient).
- DOM order = visual order. Never a positive `tabIndex`.
- Disabled: native `disabled` removes from tab order; for focusable-but-disabled (e.g. menu items, tabs) use
  `aria-disabled="true"` and block the action in the handler.
- 2.1.4 Character Key Shortcuts: no single-letter shortcuts unless scoped to a focused widget (type-ahead is fine).

### 4. Focus — 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured, 1.4.11 Non-text Contrast
- Visible `:focus-visible` ring on every focusable part (use the component's `ring-focus`/`halo` tokens built on
  `shadow.focus`). Never `outline: none` without a replacement.
- The ring must stay visible in forced-colors mode: keep `outline: thin solid transparent` (or the transparent border)
  so the system colour shows through.
- The ring needs **3:1** against the surrounding background in both themes.
- Focus moves on purpose: open Modal → first focusable (or the dialog title); close → back to the trigger.
  Deleting a Pill/row → focus the neighbour, never `<body>`.
- Sticky headers, toasts and popovers must not fully cover the focused element (2.4.11): toasts sit in a corner
  layer and don't take focus; scroll containers use `scroll-padding` for sticky parts.

### 5. Colour and contrast — 1.4.1, 1.4.3, 1.4.11
| What | Minimum |
|---|---|
| Body/label text (< 18.66px bold or < 24px) | **4.5:1** |
| Large text (≥ 24px, or ≥ 18.66px semibold+) | 3:1 |
| Placeholder, muted, helper text | 4.5:1 (it is still text) |
| Control edges needed to find the control (input ring, checkbox box, switch track off), icons that carry meaning, focus ring, chart marks | **3:1** against adjacent colour |
| Disabled controls, decorative icons, logos | exempt |

- Check every **text/background token pair** the component introduces, in light **and** dark, in **every state**
  (hover, pressed, selected, invalid). Compute from the resolved values in `tokens.palette` (`@my-ds/tokens`);
  write the ratios in the PR/wrap-up. If a pair fails, fix the **token** (add/repoint a semantic token) — never
  patch component CSS with a raw colour.
- Text on gradients (`gradient.ai`, `accent` sheen) must pass at the **worst** stop. `aiText` gradient text needs ≥ 4.5:1
  at every stop against its background.
- Colour is never the only signal (1.4.1): status = colour + word (+ icon); invalid = colour + message + `aria-invalid`;
  selected = colour + check/weight/indicator; links in text are underlined or have 3:1 against body text plus a
  non-colour cue on hover/focus.

### 6. Size, spacing and reflow — 2.5.8 Target Size, 1.4.4, 1.4.10, 1.4.12
- **2.5.8 (AA):** pointer targets ≥ **24×24 CSS px**, or smaller with enough spacing that a 24px circle centred on each
  target doesn't overlap another target. Watch: `button xs` (22), `badge`, Pill remove ×, Calendar day cells, Tree
  chevrons, Carousel dots, Kbd. If the visual must be smaller, extend the hit area with padding or a `::before`
  using size tokens — not by changing the visual size.
- Text resize to 200% and reflow at 320 CSS px width: no clipped text, no horizontal scroll (except Table/data grids,
  which may scroll in their own container). Don't fix heights on things that hold text; use `min-height` from size tokens.
- 1.4.12 Text Spacing: layout survives line-height 1.5, letter-spacing 0.12em, word-spacing 0.16em, paragraph spacing 2em.
  Avoid `overflow: hidden` + fixed height on text containers; truncation must expose full text (title/Tooltip).

### 7. Motion and timing — 2.2.1, 2.2.2, 2.3.3, 1.4.13
- Every animation and transition sits behind `@media (prefers-reduced-motion: reduce)` that removes movement
  (opacity-only fades are acceptable). Spinners/skeleton pulses slow or stop.
- Auto-advancing Carousel/auto-dismissing Toast: provide pause (hover **and** focus pause it) and a visible control;
  Toasts with actions must not auto-dismiss, or must be ≥ 5s and recoverable.
- **1.4.13 Content on Hover or Focus** (Tooltip, Popover-on-hover): dismissible with Escape without moving pointer/focus,
  hoverable (pointer can move onto it), persistent until hover/focus leaves. Tooltips also open on focus, never on
  hover only. Tooltip content is supplementary; anything essential lives in the label.

### 8. Forms and errors — 3.3.1, 3.3.3, 1.3.5, 3.3.7, 3.3.8
- Error = `aria-invalid="true"` + message text linked via `aria-describedby` + a non-colour cue (icon/text).
- Required = native `required` (or `aria-required`) + a visible marker with text meaning (not only "*" colour).
- Pass through `autoComplete`, `name`, `inputMode` on inputs (1.3.5 Identify Input Purpose).
- Don't block paste in any input (3.3.8 Accessible Authentication).
- Custom visuals over native inputs (Checkbox, Radio, Slider, Switch) keep the native/ARIA element as the focus and
  click target.

### 9. Status and live updates — 4.1.3 Status Messages
- Toast/Alert of type info/success → `role="status"`; error/blocking → `role="alert"`. Render the live region once and
  change its content, so screen readers announce it.
- Loading: Spinner has an accessible name ("Loading…") or `aria-hidden` with `aria-busy="true"` on the container.
  Progress uses `role="progressbar"` with `aria-valuenow/min/max` (or no `valuenow` when indeterminate) and a name.
- Result counts after filtering/searching (Dropdown, DualListbox) are announced via a polite live region.

### 10. Forced-colors / Windows High Contrast — 1.4.11
- Shadows and backgrounds disappear in `forced-colors: active`. Every edge drawn as a box-shadow ring needs the
  `border: thin solid transparent` fallback (already a project rule). Selected/checked/current states that rely only
  on fill must add a forced-colors rule using system colours (`Highlight`, `HighlightText`, `CanvasText`) — these are
  CSS system keywords, not raw colours, and are allowed inside `@media (forced-colors: active)` only.
- Icons use `currentColor` so they follow the system text colour.

## Tests (add to `<Name>.test.tsx`)

Use Testing Library queries **by role and name** — if `getByRole('button', { name: 'Close' })` can't find it, a
screen reader can't either. Cover at least:

```tsx
it('exposes role, name and state', () => {
  render(<Thing label="Notifications" checked />);
  const el = screen.getByRole('switch', { name: 'Notifications' });
  expect(el).toHaveAttribute('aria-checked', 'true');
});

it('is operable from the keyboard', async () => {
  const user = userEvent.setup();
  render(<Thing label="Notifications" />);
  await user.tab();
  expect(screen.getByRole('switch')).toHaveFocus();
  await user.keyboard(' ');
  expect(screen.getByRole('switch')).toBeChecked();
});

it('links its description and error', () => {
  render(<Thing label="Email" description="Work address" error="Required" />);
  const el = screen.getByRole('textbox', { name: 'Email' });
  expect(el).toHaveAccessibleDescription(expect.stringContaining('Required'));
  expect(el).toHaveAttribute('aria-invalid', 'true');
});

it('returns focus to the trigger on Escape', async () => { /* popups only */ });
it('requires a label for icon-only use', () => { /* render with label, query by name */ });
```

Per pattern, also test every key in its keyboard map (arrows, Home/End, Enter/Space, Escape, type-ahead) and that
only one item is in the tab order for composite widgets.

jsdom can't check contrast, focus visibility, reflow or forced-colors — those are verified in Storybook (axe panel +
by hand) and must be listed as such in the wrap-up.

## Done means

- [ ] Pattern chosen from `references/patterns.md`, roles/states/keys match it
- [ ] Every interactive part named; icon-only requires `label`
- [ ] Full keyboard path; Escape and focus return for popups; no traps
- [ ] `:focus-visible` ring ≥ 3:1, visible in forced-colors
- [ ] Contrast ratios computed for every new token pair, light + dark, all states
- [ ] Targets ≥ 24px or spaced; reflow/200% zoom OK
- [ ] Reduced-motion rule for every animation; hover/focus content dismissible + hoverable
- [ ] Errors/status announced; colour never the only signal
- [ ] a11y tests added; `pnpm test` + `pnpm typecheck` pass; Storybook axe panel clean in both themes
