# Decisions

Why TimeScroll UI works the way it does. Newest decisions go at the bottom.

## Tokens live in code, not Figma

`tokens/tokens.json` is the source of truth and Figma is updated to match. A change is
then reviewed, tested and versioned like any other code. Style Dictionary turns the file
into CSS variables. It is free and runs locally.

The file follows the Design Tokens Community Group format (2025.10), so other token tools can
read it. The one custom part is each color's dark value, kept in `$extensions`. The format
has its own way to describe themes, but it needs extra files for what is one value per color.

Nothing syncs the two automatically. The tokens are few and rarely change, so updating Figma
by hand in the same round of work is simpler than running a sync tool. Each Figma variable
shows its CSS name in Dev Mode.

## Plain CSS with a prefix

Components use ordinary class names such as `.ts-button`. CSS Modules would prevent name
clashes automatically, but they hide class names behind generated ones. Readable names
make the system easier to customize and learn from. The cost is that class names are
public, so renaming one is a breaking change.

## Styles sit in a cascade layer

Everything is inside `@layer timescroll`. An app's normal CSS beats a layer, so nobody
needs `!important` to override a component. The cost is that an app's CSS reset beats it too,
unless the reset is in an earlier layer. The docs explain how.

## Light and dark use `light-dark()`

Each color variable holds both values, which matches how the colors are set up in Figma.
The system setting decides by default and `data-theme` overrides it on any element, so no
theme provider is needed. The cost is that browsers from before mid-2024 are not supported.

## The palette is public, but purpose colors come first

Palette colors such as `--ts-neutral-800` are in the CSS, so an app can use an exact shade.
They are the same in both themes. Colors with a purpose, such as `--ts-text-primary`, point
to a palette color for each theme, so they are the better choice in most cases. The cost is
that palette names are public, so renaming or removing one is a breaking change.

## Values used by one component are not tokens

A value gets a variable when more than one component needs it. Otherwise it is written in
that component's CSS. A color is written as a light and dark pair of palette colors. This
keeps the token list short. The five text styles are the exception: only some are shared so
far, but apps need them for their own headings and text.

Figma can only switch a color between light and dark through a variable, so a few of these
are still variables there. They sit in a group called `component` and are not tokens.

## Icons take the color of their text

Icons are drawn in `currentColor`, so an icon in a button always matches its label. There
are no separate icon colors to keep in step.

## A button without text is an icon button

There is no `iconOnly` prop. Leaving out the text makes the button square, and TypeScript
then requires an `aria-label`. One fact is stated once, so the two can't disagree.

## A button can render a link

Some buttons go to another page, so they should be real links. `render` takes the link and
Button gives it the styles, icons and text. Unlike `ts-link`, a class isn't enough here, because
Button also sets the variant, makes icon-only buttons square and requires them to have a name.
An `href` prop would skip the app's router, and an `as` prop makes the types hard to read.

## Pagination disables its buttons at the ends

Previous is disabled on the first page and Next on the last. They aren't hidden, so nothing
moves. They use `aria-disabled` instead of `disabled`, which would drop the keyboard focus of
someone who just pressed one. Button styles both the same way.

## Card has no width of its own

Card fills its parent and the app decides how wide that is. The same Card then works beside
a timeline on a desktop and at full width on a phone.

## Text is sized in rem, everything else in px

Text grows when someone raises their browser's font size. Hairlines, ticks and spacing
stay crisp.

## Muted text has limited backgrounds

In dark, `--ts-text-muted` reaches 4.41:1 on `--ts-bg-subtle`, just short of the 4.5:1
minimum. Use it only on `--ts-bg-stage` and `--ts-bg-panel`.

## Dates are plain objects, not `Date`

A date is `{ year, month, day }`, and only the year is required. JavaScript's `Date` can't say
"sometime in 1865" and makes BC years awkward. Here the parts that are filled in show how exact
a date is. BC years are negative and there is no year 0, as in history books.

A date that can't exist throws an error. A wrong date placed quietly on a timeline is harder to
notice. February 29 is allowed in every year, because old calendars had leap years ours doesn't.

## Crowded labels move, dots don't

A dot always marks the true date. When labels would overlap they move apart, and a bent line
joins each one to its dot. Labels move as little as possible in total, and the lines never
cross. Tests check both on thousands of made-up timelines, and compare the result with the
Figma design.

## Ticks count in 1, 2 and 5

Labeled ticks are 1, 2 or 5 years apart, or those numbers times 10, 100 and so on. Zooming
picks the step that keeps them readable. Between single years the short ticks are months.

## Months appear when there is room

Once labeled years would be closer than 80 pixels, the labels switch to months: every 6, 3, 2
or 1 months, with the year on January. Years then use the primary text color, so they stand out
from the months.

The events follow the ruler. They show only the year until the ruler shows months, then add the
short month and day ("Jul 4, 1776"), since many events can share a year. Showing the full date
all the time would push every title about 12 characters to the right. The stacked layout has no
ruler, so it always shows the year.

When the timeline is narrow, those dates leave out the year ("Jul 4"), or the titles would be cut
short. The ruler shows the year each January, and screen readers still hear the full date.

## A marker shows the current year

Zoomed in to months, one year can be taller than the screen, so no year is in view. A marker
floats over the ruler with the exact year at that point, even when the ruler counts in tens. It
sits a little below the top, because at the very top it looked like a heading instead of a place
on the ruler. It is solid, so it doesn't look like an event.

It only shows when there is a ruler and something to scroll, so it needs no prop. It also hides at
the very top, where it would cover the first event. Screen readers
skip it, because each event already says its full date. The year is written straight to the page
instead of through React, which would render every event again while scrolling.

## Zoom goes from 1 to where every month has a label

Zoom 1 fits the whole timeline, so zooming out further only leaves empty space. Past the point
where every month has a label, zooming in shows nothing new. That point depends on how many years
the timeline covers and its height, so it is a function, `getMaxZoom`, not a fixed number. The
app uses it to stop its zoom button, and Timeline ignores anything past it.

## The app controls the timeline

The app holds the zoom and the selected event, and passes them in. Zoom buttons, `Pagination`
and a card can then all work with the same values. Timeline never opens a card or changes
layout by itself. It only does what depends on its own size, such as shorter lines in a narrow
space. It measures its own width, not the screen, so it also works in a sidebar.

## An end date includes its whole period

`end={{ year: 1865 }}` shows everything in 1865, because that is what people expect when they
read it. A rough `start` or event is placed at the start of its period.

## The selected event stays put while zooming

Zooming changes the length of the timeline, so something has to move. The selected event keeps
its place on screen if it can be seen. If not, the event closest to the middle does. The scroll
position has to change along with the length, which CSS can't animate, so this is the one
animation done in JavaScript. It still uses the duration token and respects reduced motion.

## A timeline is a list of buttons with one Tab stop

Pressing Tab through every event to get past a long timeline would be tiring. The arrow keys
move between events instead. Screen readers hear a numbered list, with the full date of each
event. Ticks and years are hidden from them, because the dates already say it.

Nothing else tells a screen reader user about the arrow keys, so each event has a description:
"Use the up and down arrows to move between events, and Enter to select one." Screen readers
read it after a pause, like their own hints, and skip it when hints are turned off.

## Labels show the year

A full date on every label makes the timeline hard to scan, so labels show the year and the
card shows the rest. Once the ruler shows months, labels add the month and day (see "Months
appear when there is room"). The app can set `dateLabel` to write a label itself.

## scroll-padding says what covers the timeline

On a phone, a card can sit over the bottom of the timeline. The timeline has to know, or it
would leave the selected event under the card. `scroll-padding` is CSS's own way to say part of
a scrolling area is covered, and browsers already use it when the keyboard moves the focus, so
there is no prop for it. The timeline also adds that much room to scroll after the last event.
The spacing between events doesn't change, so opening the card doesn't move them. Closing it
only does near the end, where the extra room goes away.

## The scrollbar moves to the left beside a card

The connector has to reach the card, and a scrollbar on the right would leave a gap. With
`showConnector` on, the scrollbar is on the left.

## English only for now

"Previous", "Next", "Close" and the dates are in English. Props to change them can be added
later without breaking anyone's app, so they wait until an app needs them. For BCE and CE, an
app can set `dateLabel` on an event.

## Fixed heading levels in Card

The header title is an `h2` and the body title an `h3`, which suits a page with one `h1`. A prop
can be added later if a page needs other levels.

## Only components with state run in the browser

Next.js runs components on the server unless a file starts with `'use client'`. Timeline, Dialog,
EventList, SegmentedControl and the form controls need it. The package is built as separate
files, so Button, Card, EmptyState and functions such as `sortEvents` still work on the server.

## Releases are automatic, but a person approves them

Changesets collects the release notes and opens a pull request with the new version. Nothing
reaches npm until someone merges it. npm trusts the GitHub workflow directly, so there is no
npm password or token to store.

## Only what Studio needs in the first version

Version 1 covers browsing a timeline. These are left for later:

- Creating and editing events, including a date field that handles BC and partial dates. Added
  in 0.2
- A horizontal timeline, planned for 0.2
- A drawer. On small screens the Card docks below the timeline instead
- GSAP. CSS covers the motion so far, and every install would pay for the extra weight

## Danger colors

The Studio redesign needs error messages and a Delete button. `red-500` fails contrast as text in
dark mode (3.6:1 on the panel), so Figma now has:

- `red-300` (#ec6a60) and `red-700` (#a81f1f) in the palette
- `text-danger` and `border-danger`, both `light-dark(var(--ts-red-700), var(--ts-red-300))`
- A destructive Button: the secondary button's surfaces with `text-danger` text. Hover and
  pressed reuse the secondary colors, so no more reds are needed. The red text passes 4.5:1 on
  every one of them

`red-500` stays for the timeline's needle. In 0.2 these moved into `tokens.json` and Button, and
`tests/tokens.test.ts` checks danger text on every surface and on the destructive button.

## Links are a class

A `Link` component would only add a class to `<a>`, and apps usually render links with their
router's own component. `ts-link` works on both. It takes its size from the text around it, so
there is no size variant. Figma keeps a Link component, because that's how designers place one.

## A Field gives its control an id

`Field` connects the label, helper and error through context, so the control inside needs no
props for it. The Field sets the control's `id`, so the label points at it. `aria-describedby`
from the app is kept and added to. The hook that does this, `useFieldControl`, is exported, so a control
from the app or another library can connect too.

A SegmentedControl is a group, and a `<label>` can't point at one. It points at the Field's label
with `aria-labelledby` instead. TypeScript can't see whether it is inside a Field, so a missing
name is a warning in development, not a type error.

## Select has a wrapper

A native select can't draw an icon, and a background image can't use `currentColor`. So `Select`
wraps the select in a span with the chevron. `className` and `style` go on the wrapper, to size
and place it, and everything else, including the ref, goes on the select. Checkbox does the same
with the label around its box. Those are the exceptions to passing props to the root.

## Checkbox is a native input

It takes `checked` and `onChange`, like Input and Select, not `onCheckedChange`. It also works
without state in a plain form. Its label is part of it, because a box alone has no name.

## A tooltip shows the button's name

Tooltip has no `label` prop. It shows the button's `aria-label`, so the two can't disagree, and
screen readers skip it because they already read the name. It is only for names. Touch screens
never show it, so a hint people need belongs on the page.

It is a native popover, which sits above dialogs and can't be cut off by a scrolling parent. The
position is a small function instead of a library, because it only has to handle a short label
next to a button. The colors are the page's, swapped, since a Card is the color a panel would be.

## The layout button shows the current layout

`ScaledLayoutIcon` and `StackedLayoutIcon` show how events are spaced now, and the button's name
says what pressing it does. The theme button works the same way.

## DateField reports undefined while the year is incomplete

A `TimelineDate` always has a year, so an empty or half-typed year can't be one. DateField keeps
what was typed and reports `undefined` until it is a whole number other than 0. The app decides
whether that is an error. BC and AD are a SegmentedControl, and the day list follows the month,
with 29 days in February.

## The app closes the dialog

Escape and a click outside call `onOpenChange(false)` instead of closing, so the app can ask
"Discard changes?" first. Dialog uses the native `<dialog>` with `showModal()`, which keeps the
focus inside and puts it back on close without extra code. A wide dialog fills screens narrower
than 480px, because a form needs the room. A message stays a box. The backdrop is 40% in the
light theme and 70% in the dark one, where 70% in light felt heavy.

Browsers focus the dialog's body when it scrolls. Dialog then moves the focus to the first field,
so a form starts in the same place at any height. A long message keeps the focus on the body, so
the arrow keys scroll it.

## EventList has no public item

EventList takes the events, like Timeline, and draws its own rows. An `EventListItem` export
would let rows drift from the list's keyboard handling. Long titles wrap instead of being cut off.
EventList calls `onSelectedIdChange` even for the selected event, because pressing it again
reopens its dialog.
