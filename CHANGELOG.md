# @timescroll/ui

## 0.4.0

### Minor Changes

- 4dd2f65: Add `MinusIcon`, to go with `PlusIcon` on zoom buttons. The usage guide now explains how to use your own icons.

### Patch Changes

- a524ad7: `Timeline` keeps the selected event out from under a card that covers part of it. Set `scroll-padding-bottom` on the timeline to the height of the card.

## 0.3.0

### Minor Changes

- 54cc3ef: - Add `render` to `Button`, to make it a link: `<Button render={<Link to="/signup" />}>`.
  - `Field` can label a `SegmentedControl`. A `SegmentedControl` without a name now warns in development instead of failing the type check.
  - Fix `Dialog` focusing its body instead of the first field when a form is tall enough to scroll.
  - Fix the month in `DateField` not filling the row.
- 8e349cc: - Add `Tooltip`, which shows the `aria-label` of an icon-only button on hover and keyboard focus.
  - Add `Checkbox`, a native checkbox with its label.
  - `Timeline` shows the current year in a marker over the ruler while it scrolls.
  - With `showConnector`, the scrollbar on the left no longer covers the years on a Mac.
  - Add `ScaledLayoutIcon`, `StackedLayoutIcon` and `EditIcon`.

## 0.2.0

### Minor Changes

- fbdca8e: Add components for editing timelines: `Dialog`, `Field`, `Input`, `Textarea`, `Select`, `DateField`, `SegmentedControl`, `EmptyState` and `EventList`, plus `useFieldControl` to connect a control of your own to a `Field`. Add a destructive `Button` variant, `ExternalLinkIcon`, the `ts-link` class, and the danger colors `--ts-text-danger`, `--ts-border-danger`, `--ts-red-300` and `--ts-red-700`.

## 0.1.0

### Minor Changes

- The first release: Timeline, Card, Pagination, Button and ten icons, with light and dark themes. It works with React 18 and 19, and with Next.js. `USAGE.md` explains how to set it up and customize it.
