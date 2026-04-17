# HNG Frontend Wizards — Stage 1a: Advanced Todo Card

An interactive, stateful, single Todo Card built with vanilla HTML, CSS, and JavaScript.

## Run locally

Open `index.html` in a browser. No build step is required.

## What changed from Stage 0

Stage 0 rendered a static card. Stage 1a adds real state and interactions while keeping
the same single-card scope:

- **Edit mode** — clicking Edit swaps the view for a form (`test-todo-edit-form`) with
  inputs for title, description, priority, and due date. Save commits the new values;
  Cancel restores the pre-edit snapshot. Escape also cancels.
- **Status control** — a `<select>` (`test-todo-status-control`) now drives status and
  stays synchronized with the checkbox and the status pill.
- **Priority indicator** — a colored dot (`test-todo-priority-indicator`) plus the
  wrapper's left border accent both react to Low / Medium / High.
- **Expand / collapse** — descriptions longer than 120 characters are collapsed by
  default using line clamping. The toggle (`test-todo-expand-toggle`) has
  `aria-expanded` and `aria-controls` pointing to the collapsible section id.
- **Time management** — the remaining-time label updates every 45 seconds, shows
  granular output ("Due in 2 days", "Due in 3 hours", "Overdue by 1 hour"), and is
  replaced with "Completed" (timer stopped) when the task is Done. An overdue badge
  (`test-todo-overdue-indicator`) plus a red border accent appear when past due.
- **Single source of truth** — a `state` object holds the current values; a single
  `applyState()` function renders them and keeps checkbox, status dropdown, status
  pill, visual theming, and time logic in sync.

## Design decisions

- **Data-attribute driven theming.** The wrapper carries `data-priority` and
  `data-status`, and CSS variables (`--priority-color`, `--status-color`,
  `--status-bg`) are re-scoped via attribute selectors. This keeps the JS minimal
  (no inline styles) and lets CSS own the visual language.
- **DOM order matches the required tab order** (checkbox → status control → expand
  toggle → edit → delete → save/cancel), so no `tabindex` juggling is needed.
- **Edit form uses native submit.** Pressing Enter inside the title input triggers
  save; Escape cancels. The browser-native `required` on the title input prevents
  empty titles.
- **Snapshot on open, restore on cancel.** `openEditMode()` shallow-copies `state`
  into `snapshot`; Cancel re-merges it, so the view always reflects either the
  committed or pre-edit values.

## Accessibility notes

- Every edit field has an associated `<label for="…">`.
- The status `<select>` has a visually hidden label ("Status") for an accessible
  name.
- The expand toggle uses `aria-expanded` and `aria-controls="description-section"`;
  the collapsible container carries the matching `id`.
- `test-todo-time-remaining` is in an `aria-live="polite"` region so time updates
  are announced without interrupting the user.
- Focus is moved into the title input on edit open, and restored to the Edit
  button when the form closes (either Save or Cancel).
- Decorative SVGs are marked `aria-hidden="true"` and `focusable="false"`; the
  Edit and Delete buttons carry `aria-label`s.
- A visible `:focus-visible` outline is preserved for keyboard users.

## Known limitations

- The edit form does not implement a strict focus trap; it's marked optional in the
  brief, and Escape/Save/Cancel all return focus correctly on close.
- There is no persistence — reloading the page resets the card to its initial
  values.
- Time updates run on a fixed 45-second interval; they are not re-synced to the
  wall clock (e.g., the moment a minute boundary crosses).
- The due-date input is a native `<input type="date">`, so time-of-day within a
  day is not editable from the UI; due dates are treated as midnight of the
  selected date.

## Test IDs

Stage 0 (preserved): `test-todo-card`, `test-todo-complete-toggle`,
`test-todo-title`, `test-todo-description`, `test-todo-tags`, `test-todo-status`,
`test-todo-priority`, `test-todo-edit-button`, `test-todo-delete-button`,
`test-todo-due-date`, `test-todo-time-remaining`.

Stage 1a (new): `test-todo-edit-form`, `test-todo-edit-title-input`,
`test-todo-edit-description-input`, `test-todo-edit-priority-select`,
`test-todo-edit-due-date-input`, `test-todo-save-button`, `test-todo-cancel-button`,
`test-todo-status-control`, `test-todo-priority-indicator`,
`test-todo-expand-toggle`, `test-todo-collapsible-section`,
`test-todo-overdue-indicator`.
