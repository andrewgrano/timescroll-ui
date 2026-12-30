# Using TimeScroll UI

How to add `@timescroll/ui` to an existing React app and make it fit. Written for people and
for AI coding tools. The docs, with working examples, are at
https://andrewgrano.github.io/timescroll-ui/.

## Set up

```bash
npm install @timescroll/ui
```

Import the styles once, near the root of the app:

```tsx
import '@timescroll/ui/styles.css';
```

- **React 18 and 19** both work.
- **Next.js:** components with state, such as `Timeline`, `Dialog` and the form controls, start
  with `'use client'`, so they can be used from a server component. `Button`, `Card`,
  `Pagination`, `EmptyState` and the icons render on the server.
- **Fonts:** the design uses IBM Plex Sans and IBM Plex Mono. The package doesn't include them.
  Load them in the app, for example with Fontsource, or the system fonts are used.
- **Language:** dates and the words on built-in buttons (Previous, Next, Close) are in English.

## What's in the package

| Export                                                                                                                                                                                                                          | What it is                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `Timeline`                                                                                                                                                                                                                      | A vertical timeline of events. The main component.           |
| `EventList`                                                                                                                                                                                                                     | The same events as a plain list, for scanning and editing.   |
| `Card`, `CardHeader`, `CardBody`, `CardTitle`, `CardFooter`                                                                                                                                                                     | A panel for the details of an event.                         |
| `Dialog`                                                                                                                                                                                                                        | A modal dialog for a message or a form.                      |
| `Field`, `Input`, `Textarea`, `Select`, `useFieldControl`                                                                                                                                                                       | A label, helper and error around a text box or a select.     |
| `DateField`                                                                                                                                                                                                                     | A year, BC or AD, and an optional month and day.             |
| `SegmentedControl`                                                                                                                                                                                                              | One choice from a few short options, side by side.           |
| `Checkbox`                                                                                                                                                                                                                      | A yes or no choice with its label.                           |
| `Tooltip`                                                                                                                                                                                                                       | The name of an icon-only button, on hover and focus.         |
| `EmptyState`                                                                                                                                                                                                                    | Takes the place of a list with nothing in it yet.            |
| `Pagination`                                                                                                                                                                                                                    | Previous and Next buttons with "3 / 12" between them.        |
| `Button`                                                                                                                                                                                                                        | Primary, secondary or destructive, with text, icons or both. |
| `CaretLeftIcon`, `CaretRightIcon`, `ChevronDownIcon`, `CloseIcon`, `EditIcon`, `ExternalLinkIcon`, `HomeIcon`, `MenuIcon`, `MinusIcon`, `MoonIcon`, `PlusIcon`, `ScaledLayoutIcon`, `ShareIcon`, `StackedLayoutIcon`, `SunIcon` | 16px icons in `currentColor`.                                |
| `sortEvents`, `formatDate`                                                                                                                                                                                                      | Put events in timeline order, and write a date as text.      |
| `getSuggestedZoom`, `getMaxZoom`                                                                                                                                                                                                | Pick a starting zoom, and find the most a timeline can zoom. |

Links are a class, not a component, so they work with any router: `className="ts-link"`.

Every prop is documented in the type definitions, so an editor shows the details on hover.

Every component passes native HTML props, `className`, `style` and `ref` through to its root
element. `Tooltip` has no element of its own, so those go on the button inside it.

## Dates

A date is a year, with a month and day only when they're known:

```ts
{ year: 1865, month: 4, day: 3 } // April 3, 1865
{ year: 1865, month: 4 }         // April 1865
{ year: 1865 }                   // 1865
{ year: -44, month: 3, day: 15 } // March 15, 44 BC
```

- Write dates as these objects, not JavaScript `Date`s, which always have a day and a time zone.
- BC years are negative. There is no year 0, so `{ year: 0 }` throws an error.
- A date that can't exist, such as `{ year: 1865, month: 2, day: 30 }`, also throws.
- For a date that isn't exact, add `dateLabel` to the event, such as `dateLabel: 'c. 1200'`. The
  timeline shows it instead of the date.

An event needs an `id`, `title` and `date`. Add any other fields the app uses, such as a
description:

```ts
type MyEvent = TimelineEvent & { description: string };
```

## The timeline

`Timeline` fills the height of its parent, so give the parent a height. The app keeps track of
the selected event:

```tsx
const [selectedId, setSelectedId] = useState<string | null>(null);

<div style={{ height: 600 }}>
  <Timeline events={events} selectedId={selectedId} onSelectedIdChange={setSelectedId} />
</div>;
```

- **`layout`:** `scaled` (the default) places events by date, with a ruler. `stacked` spaces them
  evenly and has no ruler. On small screens, `stacked` usually works better.
- **`start` and `end`:** set the range shown, such as `start={{ year: 1776 }}` and
  `end={{ year: 1776 }}` for all of 1776. Events outside it are hidden. Without them, the range
  fits the events.
- **`zoom`:** at 1 the whole range fits. Higher numbers make it longer, and it scrolls. The app
  owns the zoom, such as with zoom buttons. It goes from 1 to `getMaxZoom`, and values outside
  that are ignored.
- **Months and days:** once there's room, the ruler labels months, and events show their month
  and day.
- **Current year:** when the timeline is long enough to scroll, a marker over the ruler shows the
  year at that point once it leaves the top. There is nothing to turn on.
- **`showConnector`:** draws a line from the selected event to the right edge, to meet a card
  placed beside the timeline. It's hidden when the timeline is narrower than 480px.

### Zoom buttons

```tsx
const [zoom, setZoom] = useState(1);
const root = useRef<HTMLDivElement>(null);
const [maxZoom, setMaxZoom] = useState(1);

// The limit depends on the timeline's height, so measure it after it renders.
useEffect(() => {
  setMaxZoom(getMaxZoom(events, { availableSpace: root.current?.clientHeight ?? 0 }));
}, [events]);

<Timeline ref={root} events={events} zoom={zoom} /* … */ />
<Button onClick={() => setZoom(Math.min(maxZoom, zoom * 1.5))} disabled={zoom >= maxZoom}>
  Zoom in
</Button>
```

`getSuggestedZoom(events, { availableSpace })` picks a starting zoom that gives most events room.
Both take the same `start` and `end` as the timeline, if it has them.

### A card for the selected event

The timeline only says which event is selected. Showing its details is up to the app. A common
pattern is a card beside the timeline, with Previous and Next:

```tsx
const ordered = sortEvents(events); // the order of the timeline
const index = ordered.findIndex(({ id }) => id === selectedId);
const event = ordered[index];
const timeline = useRef<TimelineActions>(null);

<Timeline
  actionsRef={timeline}
  events={ordered}
  selectedId={selectedId}
  onSelectedIdChange={setSelectedId}
  showConnector
/>;

{
  event && (
    <Card>
      <CardHeader
        eyebrow="1861 — 1865"
        title="The Civil War"
        onClose={() => {
          setSelectedId(null);
          timeline.current?.focusEvent(event.id); // returns the keyboard focus to the timeline
        }}
      />
      <CardBody>
        <CardTitle subtitle={formatDate(event.date)}>{event.title}</CardTitle>
        <p>{event.description}</p>
      </CardBody>
      <CardFooter>
        <Pagination
          page={index + 1}
          count={ordered.length}
          onPageChange={(page) => setSelectedId(ordered[page - 1]?.id ?? null)}
        />
      </CardFooter>
    </Card>
  );
}
```

Put the card right after the timeline in the page, so screen reader users reach it next.

On a small screen, the card can sit over the bottom of the timeline instead. Set the timeline's
`scroll-padding-bottom` to the height of the card while it's open. The selected event then scrolls
to where it can be seen:

```css
.my-timeline[data-card-open] {
  scroll-padding-bottom: 55%;
}
```

`CardHeader` is an `h2` and `CardTitle` is an `h3`.

## Forms

Wrap each control in a `Field`. It connects the label, helper and error, so a screen reader reads
them with the control, and it marks the control invalid when there is an error:

```tsx
<Field label="Title" error={titleError}>
  <Input value={title} onChange={(event) => setTitle(event.target.value)} />
</Field>
```

`Input`, `Textarea`, `Select` and `Checkbox` are the native elements with TimeScroll styles, so
they take the usual props. `Select`'s `className` and `style` go on a wrapper that holds its
chevron, and `Checkbox`'s go on its label.

A `Checkbox` has its own label, so it only needs a Field for helper or error text:

```tsx
<Checkbox checked={optIn} onChange={(event) => setOptIn(event.target.checked)}>
  Email me about new features
</Checkbox>
```

A control of your own connects to its Field with `useFieldControl`. Spread its result on the
element that takes focus:

```tsx
const ImagePicker = (props: ComponentPropsWithoutRef<'input'>) => (
  <input type="file" {...useFieldControl(props)} />
);
```

A `SegmentedControl` takes its name from the Field too. Outside a Field, give it an `aria-label`.
Don't put a `DateField` in a Field. It has its own `label`, `helper` and `error`.

`DateField` edits a `TimelineDate`. It reports `undefined` while the year is empty or not a
number, so check for that before saving:

```tsx
const [date, setDate] = useState<TimelineDate | undefined>(event.date);

<DateField
  label="Date"
  helper="Month and day are optional."
  error={date ? undefined : 'Enter a year.'}
  value={date}
  onValueChange={setDate}
/>;
```

## Editing events

`EventList` lists the same events as `Timeline`, by date. Pressing one calls
`onSelectedIdChange`, even when it is already selected, so the app can open it in a `Dialog`:

```tsx
const [editingId, setEditingId] = useState<string | null>(null);

<EventList
  aria-label="Events"
  events={events}
  selectedId={editingId}
  onSelectedIdChange={setEditingId}
/>
<Dialog
  open={editingId !== null}
  onOpenChange={(open) => !open && setEditingId(null)}
  title="Edit event"
  size="wide"
  footer={
    <>
      <Button variant="destructive">Delete</Button>
      <Button onClick={() => setEditingId(null)}>Cancel</Button>
      <Button variant="primary" type="submit" form="event-form">Save</Button>
    </>
  }
>
  <form id="event-form">{/* Fields */}</form>
</Dialog>
```

Escape and a click outside call `onOpenChange(false)`, but the dialog only closes when `open`
turns false. To ask "Discard changes?" first, open a second dialog instead of closing. A
destructive button placed first in the footer sits on the left. A `wide` dialog fills screens
narrower than 480px.

When the list is empty, show an `EmptyState` in its place:

```tsx
<EmptyState title="No events yet" action={<Button variant="primary">Add event</Button>}>
  Add the first event to start your timeline.
</EmptyState>
```

## Buttons that are links

When a button goes to another page, give it a link with `render`. It works with a plain `<a>` and
with any router's link:

```tsx
<Button variant="primary" render={<Link to="/signup" />}>
  Create account
</Button>
```

The page gets a real link, so people can open it in a new tab. It can't be `disabled`. When the
button does something on the page, leave `render` out.

## Your own icons

The package only has the icons that timelines need. `leadingIcon` and `trailingIcon` take any
element, so use your own SVG or an icon library for the rest.

For your own line icon, add the `ts-icon` class. It sets the size, line weight and color to match
the others:

```tsx
<Button
  aria-label="Search"
  leadingIcon={
    <svg className="ts-icon" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="7" cy="7" r="4" />
      <path d="m10 10 3 3" />
    </svg>
  }
/>
```

Draw it on a 16 by 16 grid, or the lines come out thicker or thinner. The class removes fills, so
leave it off a solid icon and set `width`, `height` and `fill="currentColor"` instead.

For an icon library, set the size with its own props. In Lucide, these match the icons here:

```tsx
<Button aria-label="Search" leadingIcon={<Search size={16} strokeWidth={1.75} />} />
```

## Tooltips

Wrap an icon-only button in a `Tooltip` to show its `aria-label` on hover and keyboard focus:

```tsx
<Tooltip side="left">
  <Button aria-label="Share" leadingIcon={<ShareIcon />} />
</Tooltip>
```

It switches sides when there is no room. It doesn't show on touch screens, so don't use it for
anything people need to know.

## Themes

Colors follow the system's light or dark setting. To choose one, set `data-theme` on any
element. It applies to everything inside, so one section can differ from the rest of the page:

```html
<html data-theme="dark"></html>
```

Use `light` or `dark`. Remove the attribute to follow the system again.

## Customize

All styles sit in a cascade layer named `timescroll`, so the app's own CSS wins without
`!important` or extra specificity.

**If the app has a CSS reset** that sets `padding: 0` or `margin: 0` on everything, put it in a
layer that comes first, or it will remove spacing from these components:

```css
@layer reset, timescroll;
```

**Use the tokens in the app's own CSS**, so it matches:

```css
.my-panel {
  padding: var(--ts-space-4);
  background: var(--ts-bg-panel);
  color: var(--ts-text-primary);
  font: var(--ts-type-body);
}
```

**Change a token** to change it everywhere. Colors need a value for each theme:

```css
:root {
  --ts-border-accent: #3b6ea8;
  --ts-text-accent: light-dark(#2c5a8f, #8fb4e0);
  --ts-font-sans: 'Inter', system-ui, sans-serif;
}
```

Or set them on one element to change only what's inside it.

**Change one component** with its class names, which start with `ts-`. Variants are data
attributes:

```css
.ts-button[data-variant='primary'] {
  border-radius: var(--ts-radius-md);
}
```

### Tokens

| Group    | Tokens                                                                                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Surfaces | `--ts-bg-stage` (the page), `--ts-bg-panel`, `--ts-bg-subtle`                                                      |
| Text     | `--ts-text-primary`, `--ts-text-secondary`, `--ts-text-muted`, `--ts-text-accent`, `--ts-text-danger`              |
| Borders  | `--ts-border-default`, `--ts-border-strong`, `--ts-border-accent`, `--ts-border-danger`                            |
| Space    | `--ts-space-0`, `-1` (4px), `-2`, `-3`, `-4`, `-6`, `-8`, `-10`, `-12` (48px)                                      |
| Radius   | `--ts-radius-none`, `-xs` (2px), `-sm` (4px), `-md` (8px)                                                          |
| Type     | `--ts-type-display`, `-title`, `-body`, `-meta`, `-caption` (use with `font:`), `--ts-font-sans`, `--ts-font-mono` |
| Motion   | `--ts-duration-fast`, `-base`, `-slow`, `--ts-ease-out`, `--ts-ease-in-out`                                        |
| Palette  | `--ts-neutral-100` to `-900`, `--ts-brass-500`, `-700`, `--ts-red-300`, `-500`, `-700`                             |

Prefer the colors with a purpose, such as `--ts-text-primary`. They change with the theme. The
palette colors don't, so using one picks the same color for both themes.

The durations become 0 when someone prefers reduced motion, so use them for any movement.

## Accessibility

The components handle keyboard use, focus styles and screen reader names. A few things are the
app's job:

- **Icon-only buttons need a name:** `<Button leadingIcon={<ShareIcon />} aria-label="Share" />`.
  TypeScript requires one.
- **Icons are hidden from screen readers** unless they get an `aria-label`.
- **Return the focus** to the timeline when a card closes, with `focusEvent`, as in the example
  above.
- **Check the contrast** of any colors the app changes: at least 4.5:1 for text, in both themes.
- **Give an EventList a name**, such as `aria-label="Events"`. A SegmentedControl outside a Field
  needs one too, and warns in development when it's missing.

The timeline and the event list are each one Tab stop. The up and down arrows move between events, Home and End go to the
first and last, and Enter selects.
