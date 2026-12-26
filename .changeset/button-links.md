---
'@timescroll/ui': minor
---

- Add `render` to `Button`, to make it a link: `<Button render={<Link to="/signup" />}>`.
- `Field` can label a `SegmentedControl`. A `SegmentedControl` without a name now warns in development instead of failing the type check.
- Fix `Dialog` focusing its body instead of the first field when a form is tall enough to scroll.
- Fix the month in `DateField` not filling the row.
