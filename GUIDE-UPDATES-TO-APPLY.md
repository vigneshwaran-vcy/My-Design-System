# Guide updates to apply by hand

Claude's edits to `CLAUDE.md` and `.claude/skills/` are blocked by a permission check, so these changes are listed
here for you to paste in. Each gives the current text and its replacement. Delete this file when done.

---

## CLAUDE.md

### 1. Icons rule (line 68–71)
Replace
```
- Icons: Solar, Linear style only (https://icones.js.org/collection/solar), via `<Icon name="…" />` from `components/Icon`.
  Never hand-draw an icon SVG. To add one, put its Solar name in `LINEAR` in `packages/ui/scripts/build-icons.mjs` and run
  `pnpm --filter @my-ds/ui icons` (regenerates `icons.generated.ts`; only listed icons are bundled). Bare `check`/`close`/`info`/`alert`
  are Solar's circled glyphs with the circle removed. Icons are decorative (aria-hidden) unless given `label`.
```
with
```
- Icons: Solar (https://icones.js.org/collection/solar), via `<Icon name="…" />` from `components/Icon`. Linear style
  everywhere, with three exceptions: the "more"/overflow icon `menu-dots` is Solar's solid (bold) dots; `tone="duotone"`
  (Solar Line Duotone, lighter part at `--ds-opacity-50`) only in visual areas (EmptyState tile, FileSelector drop zone
  and file tiles, feature tiles), set per icon or with `<IconToneProvider tone="duotone">`; and the Kbd keycap glyphs
  shift/option/control/return/tab/space are Lucide (`KEYS_LUCIDE`). Controls, fields, menus, navigation, tables and
  status icons stay Linear.
  Never hand-draw an icon SVG. To add one, put its Solar name in `LINEAR` in `packages/ui/scripts/build-icons.mjs` and run
  `pnpm --filter @my-ds/ui icons` (regenerates `icons.generated.ts`, with the Line Duotone version where Solar has one;
  only listed icons are bundled). Bare `check`/`close`/`info`/`alert`/`add`/`minus`
  are Solar's circled glyphs with the circle removed. Icons are decorative (aria-hidden) unless given `label`.
```

### 2. Buttons rule (after line 79, "…a modal with a Cancel needs no ×.")
Add
```
  Front and tail slots: `leadingIcon` / `trailingIcon` take an icon name (`"add"`) or a node; the side with an icon pads
  one step tighter, the loading spinner replaces the front icon. With no label a Button is square and icon-only
  (needs `aria-label`); prefer ButtonIcon for icon-only actions.
```

### 3. Field focus rule (new bullet under "Component rules", after the "Edges and elevation" bullet)
```
- Field focus (shadcn style): Input, Textarea, Dropdown, the pickers, Checkbox, Radio and Switch turn their edge
  `color.border.ring` (primary 500) and add `shadow.ring`, a 2px ring at `primaryAlpha.20` (light) / `.30` (dark).
  Invalid: a `color.border.danger` (danger 600) edge plus `shadow.ringDanger` at `dangerAlpha.30` (light) / `.40` (dark).
  The soft 4px `shadow.focus` halo is for buttons, links and other non-field controls.
```

### 4. Personality (line 25)
Replace ``keep a faint top sheen (`gradient.accent`/`danger`)`` with ``keep a faint top sheen (`gradient.accent|danger|success|warn|violet`)``.

### 5. Gradients (line 29–30)
- After `dangerActive,` add `success, successHover, successActive, warn, warnHover, warnActive, violet, violetHover, violetActive (status solids),`
- Replace `except accent/danger (+Hover) which add a 10% white top sheen for the premium Primary/Delete look`
  with `except accent/danger/success/warn/violet (+Hover), which add a 10% white top sheen for the premium solid buttons`.

### 6. Density (line 42)
Replace `table cells pad 8 (sm 4).` with `table cells pad 8 (sm 4); the first and last columns pad 12 (sm 8).`

### 7. Shadows (line 47)
Append to the list: `, ring, ringDanger (field focus), lifted, liftedHover, track, thumb, knob, flatAccent, flatSuccess, flatWarn, flatDanger, flatViolet (+Hover each: the coloured ring of the secondary-* buttons)`

### 8. Opacity (line 49)
Replace `20 / 30 / 40 / 70 / 80 for de-emphasised icons, spinner tracks and pulses`
with `20 / 30 / 40 / 50 / 70 / 80 for de-emphasised icons, the duotone icon tone, spinner tracks and pulses`.

### 9. Colours rule (line 67)
After `Only \`transparent\` and \`currentColor\` may be written directly.` add
` System colour keywords (\`Highlight\`, \`CanvasText\`…) are allowed only inside \`@media (forced-colors: active)\`.`

### 10. Master table, docs row (line 16)
Replace the "Read first" cell with
`` `apps/playground/src/docs/` (component pages `components/<Name>Docs.tsx`, registered in `App.tsx`; every page has an "AI guide" Markdown export from `docs/aiGuide.ts`); `apps/docs/src/*.mdx` for Storybook (`DesignSystemGuide.mdx` renders `DESIGN-SYSTEM.md`, so edit the .md, not the .mdx) ``

### 11. How tokens work
- Line 97: replace `` `border`, `blur`, `motion`, `breakpoint` `` with `` `border`, `blur`, `opacity`, `motion`, `breakpoint`, `layer` ``.
- Line 99: replace `(primary, violet, pink, sky, fuchsia, gray, success, warn, danger)` with `(primary, violet, pink, sky, fuchsia, gray, neutral, success, warn, danger)`.
- Line 111: replace `ring (a colour inside a box-shadow)` with `ring (a focus ring: a colour or a \`shadow.ring*\` value)`.
- Line 113–114: replace `danger 600, gray 900, black and white` with `danger 600, gray 900, neutral 900, black and white (gray and neutral also have steps 2, 4 and 6)`.
- Line 119: replace `neutral.{hover,active}` with `neutral.{faint,hover,active} (faint: table row hover, stripes and footer), track.{default,hover}, thumb`.
- Line 122: replace `` `border`: default, strong, control, accent, danger, success, warn, focus `` with
  `` `border`: default, strong, control, controlHover, accent, danger, success, warn, focus, ring (field focus edge, primary 500) ``.
- Line 126: replace `` `shadow.focus` ring `` with `` `shadow.ring` focus ring ``.

### 12. Adding a component (after step 6)
```
7. Add `<Name>Docs.tsx` in `apps/playground/src/docs/components/` and register it in `App.tsx` (`NAV` and `COMPONENT_PAGES`).
```

---

## .claude/skills/wcag-component/SKILL.md (line 64–65)
Replace
```
- Visible `:focus-visible` ring on every focusable part (use the component's `ring-focus`/`halo` tokens built on
  `shadow.focus`). Never `outline: none` without a replacement.
```
with
```
- Visible `:focus-visible` ring on every focusable part (use the component's `ring-focus`/`halo` tokens built on
  `shadow.ring` for fields, which also turn the edge `color.border.ring`, or `shadow.focus` for other controls).
  Never `outline: none` without a replacement.
```

## .claude/skills/wcag-component/references/patterns.md (line 31)
Append to the Table row's third cell: `; a scrolling container is a focusable \`role="region"\` named by the caption; selected rows carry a visually hidden "Selected"`

Add a row after it:
```
| DataTable | Table + Menu button + Checkbox | as Table; the Columns and row menus follow Menu (`menuitemcheckbox` for column toggles); select-all and row checkboxes are named ("Select {row}"); filter result count in a polite live region | as Table and Menu |
```
