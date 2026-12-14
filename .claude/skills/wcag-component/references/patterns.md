# WAI-ARIA patterns used in this design system

Source: WAI-ARIA Authoring Practices Guide (APG), https://www.w3.org/WAI/ARIA/apg/patterns/
Pick the row that matches the component, then implement **all** roles, states and keys listed.

| Component(s) | APG pattern | Roles / key attributes | Keyboard |
|---|---|---|---|
| Button, ButtonIcon | Button | native `<button type="button">`; toggle → `aria-pressed` | Enter, Space activate |
| Switch | Switch | `<button role="switch" aria-checked>` | Space (and Enter) toggles |
| Checkbox | Checkbox | native `<input type="checkbox">`; mixed → `indeterminate` (`aria-checked="mixed"`) | Space toggles |
| Radio | Radio group | native radios in `role="radiogroup"`/`<fieldset>` | Tab into checked one; arrows move + select |
| SegmentedControl | Radio group (or Toolbar of toggle buttons) | `radiogroup` + `radio` with `aria-checked` | arrows move + select; one Tab stop |
| ButtonGroup | Toolbar (only if ≥ 3 related controls) | `role="toolbar"` + `aria-label` | arrows between items; Home/End; one Tab stop |
| Tabs | Tabs | `tablist` / `tab` (`aria-selected`, `aria-controls`) / `tabpanel` (`aria-labelledby`, `tabIndex=0` if no focusable content) | Left/Right (Up/Down if vertical); Home/End; automatic activation unless panels are slow |
| Accordion | Accordion | header `<button aria-expanded aria-controls>` inside a heading; panel `role="region"` (only if ≤ 6) | Enter/Space toggle; optional Up/Down/Home/End between headers |
| Menu (action menu) | Menu button + Menu | trigger `aria-haspopup="menu" aria-expanded`; `role="menu"` / `menuitem` / `menuitemcheckbox` / `menuitemradio` | Enter/Space/Down opens to first, Up opens to last; arrows; Home/End; type-ahead; Esc closes → focus trigger; Tab closes |
| Dropdown (select-only) | Select-only combobox | `role="combobox"` (no text input) + `aria-expanded aria-controls aria-activedescendant`; `listbox` / `option` (`aria-selected`) | Down/Up/Enter/Space open; arrows; Home/End; type-ahead; Enter selects; Esc closes |
| Dropdown (searchable), Datepicker input, Timepicker input | Editable combobox with listbox/grid popup | `<input role="combobox" aria-autocomplete="list" aria-expanded aria-controls aria-activedescendant>` | Down opens/moves; Up; Enter selects; Esc closes (second Esc clears); focus stays in the input |
| Listbox, DualListbox | Listbox | `role="listbox"` (+ `aria-multiselectable`) / `option` (`aria-selected`) | arrows; Home/End; type-ahead; Space toggles (multi); Shift+arrows extend; DualListbox move buttons are real buttons with names |
| PillContainer | Listbox (or grid) | `listbox` / `option`; remove button not a tab stop | arrows; Delete/Backspace removes → focus neighbour |
| Tree, Sidebar nested nav | Tree view (Sidebar: disclosure nav is also fine) | `tree` / `treeitem` (`aria-expanded`, `aria-level`, `aria-selected`) / `group` | Up/Down; Right opens/moves to child; Left closes/moves to parent; Home/End; type-ahead; Enter activates |
| Sidebar, Breadcrumb | Landmark + links | `<nav aria-label>`; current page `aria-current="page"`; Breadcrumb in `<ol>` | Tab through links |
| Calendar, Datepicker grid | Date picker dialog / grid | `role="grid"`, cells `gridcell` with `aria-selected`; today `aria-current="date"`; month heading live | arrows by day/week; Home/End week; PageUp/PageDown month (Shift = year); Enter selects; Esc closes |
| Modal, Prompt | Dialog (modal) / Alert dialog | `role="dialog"` or `alertdialog`, `aria-modal="true"`, `aria-labelledby` (title), `aria-describedby` | focus in on open; Tab trapped; Esc closes (not for blocking alertdialog unless it has Cancel); focus back to trigger; page behind `inert` |
| Popover | Dialog (non-modal) or disclosure | trigger `aria-expanded aria-controls`; panel `role="dialog"` + name if it holds controls | Esc closes → trigger; Tab may leave |
| Tooltip | Tooltip | `role="tooltip"`; trigger `aria-describedby` → tooltip id | opens on focus and hover; Esc dismisses; never holds interactive content |
| Toast, Alert | Alert / status | `role="status"` (polite) or `role="alert"` (assertive), region rendered before content | action and close reachable by Tab; F6/landmark not required |
| Carousel | Carousel (tabbed) | `role="region" aria-roledescription="carousel"` + label; slides `role="group" aria-roledescription="slide"` "n of m"; dots as tabs | prev/next buttons; Tab to pause control first if auto-rotating; rotation pauses on hover/focus |
| Slider | Slider (multi-thumb) | native `<input type="range">` or `role="slider"` + `aria-valuenow/min/max/valuetext` + name | arrows ±step; PageUp/Down large step; Home/End min/max |
| Pagination | Navigation | `<nav aria-label="Pagination">`; current `aria-current="page"`; prev/next named | Tab |
| Table | Table (static) / Grid (interactive cells) | native `<table>`, `<th scope>`, `<caption>` or `aria-label`; sortable headers `aria-sort` with a button inside | Tab for static; grid pattern arrows only if cells are interactive |
| Progress, Spinner, ProgressIndicator | Meter / progressbar / status | `role="progressbar"` + values + name; Spinner `role="status"` with text; steps in `<ol>` with `aria-current="step"` | — |
| Input, Textarea, FormElement, FileSelector | Native form controls | `<label for>`, `aria-describedby` (hint + error), `aria-invalid`, `required` | native; FileSelector drop zone also opens via a real button |
| ColorPicker | Slider(s) + listbox of swatches | each channel a slider with `aria-valuetext`; swatches `option` named by colour name | as Slider / Listbox; hex input as text field |
| Avatar, Icon, StatusIcon, Separator, Skeleton | Image / presentation | informative → `role="img"` + name; decorative → `aria-hidden`; Separator `role="separator"` only if it separates content semantically; Skeleton region `aria-busy` | — |
| Kbd | — | native `<kbd>` | — |
| ChatInput | Textbox + toolbar | `<textarea>` with label; send is a named button; Enter sends, Shift+Enter newline (documented) | Tab to actions |

Notes:
- Use `aria-activedescendant` when focus must stay in an input (comboboxes); otherwise roving `tabIndex`.
- When a pattern needs `aria-controls`/`aria-labelledby`, generate ids with `useId()`.
- `aria-roledescription` only where APG uses it (Carousel); never to rename a standard role.
