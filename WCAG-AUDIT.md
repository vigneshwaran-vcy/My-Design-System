# WCAG 2.2 A / AA audit (colour contrast excluded)

Date: 2026-12-14. Scope: all 50 components in `packages/ui` (including the new DataTable, TableFooter, Menu checkbox
items and `strategy="fixed"`, Icon `tone`, and Button front/tail slots) and the playground docs site.

Methods:
- An axe-core 4.14 scan of all 65 playground pages, with contrast rules off.
- A second axe scan with popups open: menus, dropdowns, popovers, pickers, ButtonGroup and DataTable menus, Sidebar,
  Modal, Prompt, Toast and the docs "AI guide" dialog.
- A code review of every finding from the 2026-12-13 audit, and of all code added since, against the A and AA
  criteria and the WAI-ARIA APG patterns.

Not checked: 1.4.3 and 1.4.11 (contrast), and screen-reader testing on real devices.

**Result:** axe finds no component violations. Of the 79 findings in the previous audit, 54 were already fixed, 8
partly and 17 still open; the code review found 7 new items. Every should-fix item and the docs-site Level A issue are
now fixed. What remains is the Minor list.

Paths are relative to `packages/ui/src/components/`. SC = WCAG success criterion.

## Should fix

None open. The 11 should-fix items and the docs-site Level A issue from this audit were fixed on 2026-12-14 (see
"Fixed in this round" below).

## Minor

- **Accordion:** in a non-collapsible open item the trigger does nothing; add `aria-disabled` (Accordion.tsx:182).
- **Badge, Card, Sidebar, Tree, Menu items, DualListbox:** single-line ellipsis with no way to reach the full text
  (1.4.10/1.4.12). Badge still uses a fixed `height`. DualListbox has a `title`, which keyboard users can't reach.
- **Button:** a Button with no label relies on the caller's `aria-label`; nothing warns when it is missing. Prefer
  ButtonIcon, which requires a label.
- **ChatInput:** the default name "Message" doesn't match the placeholder "Ask anything…".
- **ColorPicker:** the hex format ("3 or 6 hex digits") is shown only after an error; make it a standing hint.
- **DataTable:**
  - The last visible column's Columns item is disabled and skipped by the arrow keys, so users can't learn why.
  - "Page x of y" is live and also changes while filtering, so it doubles the result count announcement (DataTable.tsx:323).
  - Hiding the sorted column keeps the sort with no visible indicator.
- **Datepicker:** the format is announced, but sighted users lose it once the placeholder clears; consider a visible hint.
- **Dropdown:**
  - Typing while the list is closed commits a value (Dropdown.tsx:148); open the list instead.
  - The active option needs an outline in forced-colours mode (Dropdown.css:169).
- **DualListbox:** an empty list is still a `listbox` with no options (DualListbox.tsx:265).
- **FileSelector:** rejected files are silent; announce "n files not accepted".
- **Modal:** set `inert` on the page behind it (it relies on `aria-modal` and the focus trap).
- **Popover:** clamp its width to the viewport at 320 px (Popover.css:11).
- **Progress:** status variants are colour only unless the label says the status.
- **Slider, Tabs, SegmentedControl:** arrow keys aren't swapped in right-to-left layouts.
- **Spinner, Skeleton:** the status region is mounted together with its text, so it may not be announced.
- **Switch:** document a 24 px row pitch.
- **TableFooter:** docs should show `<TableHead scope="row">` for a footer label such as "Total".
- **Tree:** axe reports `label-content-name-mismatch` on parent items. Each item's name is its own visible label, so
  2.5.3 passes; this is an axe false positive for nested tree items.

## Docs site (playground, not components)

- **Landmarks (best practice):** pages with several examples of the same component repeat landmark names (two
  "Breadcrumb" navs, two "Pagination" navs, two Accordion "Billing" regions, the Table page's section and table region).
- **Headings (best practice):** pages have no `<h1>`.
- **DualListbox "States" example:** the disabled list overflows and can't be scrolled by keyboard.

## Fixed in this round (2026-12-14)

| Component | SC | Fix |
|---|---|---|
| Prompt | 1.3.1 | The status icon is named ("Error", "Warning"…), so the dialog's name starts with the severity |
| Icon | 4.1.2 | `aria-label` works like `label`: `role="img"`, not hidden |
| Checkbox | 3.3.1 | `invalid` without `error` shows the text `invalidMessage` (default "Invalid") and describes the box with it |
| Alert | 2.4.3 | Dismissing moves focus to `returnFocusRef`, else the next focusable element, else the previous one |
| Table | 1.4.1 | Selected rows get a leading accent bar (`row-selected-marker-border`), a system-colour border in forced-colours mode |
| ProgressIndicator | 1.3.1, 4.1.2 | The current step keeps `aria-current="step"` when it is in error |
| Separator | 1.3.1 | Any label, string or node, names the separator through `aria-labelledby` |
| Menu `strategy="fixed"` | 1.4.10, 2.4.11 | Flips to the side with room and caps its height to the space left; the submenu stays on screen |
| Pill remove, FormElement help, Button / ButtonIcon `xs` | 2.5.8 | Centred 24×24 hit areas |
| Docs: Guide page | 1.4.1 | Links in prose are underlined |
| Docs: code blocks | 4.1.2 | Focusable `<pre>` blocks are named regions |

## Fixed since the last audit

Breadcrumb (button, ellipsis focus, `aria-expanded`), Kbd (spoken key names), Pill (grid pattern), Tabs (tab stop,
`aria-controls`), Tooltip (hoverable, Escape), Toast (timing, focus after dismiss, live regions, spoken severity),
ColorPicker (attributes, required), Pagination, Carousel and Calendar (`aria-disabled` at the ends), DualListbox
(Move buttons, empty message, selected check, announcements), Carousel (name, tab order, slide roles), Popover (name,
focusout), Progress (default name), Menu (groups, submenu link, forced-colours outline, `aria-keyshortcuts`), Table
(empty colSpan, focusable scroll region, spoken "Selected"), Tree (item names, chevron size), Timepicker
(`aria-expanded`, format), FileSelector (required, add announcement), FormElement (`hideLabel`), Modal (stacked keys),
Avatar (status shapes), ChatInput (upload error, counter), Checkbox (`hideLabel` size, `indeterminate`), Alert (role),
AvatarGroup (name), Calendar (range ends), DatetimePicker (single hint), Sidebar (target sizes, rail tooltips, toggle,
search count), Datepicker (`sm` button size, format), Carousel dots and ColorPicker swatch (24 px), palette swatch names.

## No issues found

ButtonGroup, DynamicIcon, EmptyState (duotone icon inside an aria-hidden tile), Input, Radio, StatusIcon, Textarea,
Kbd, Pill (apart from the remove-button size). DataTable passes the menu-button, checkbox and sortable-table patterns:
named filter, select-all with `indeterminate`, per-row checkbox and action-menu names, a hidden "Actions" header,
`aria-disabled` pager buttons that keep focus, and an always-mounted result-count live region.
