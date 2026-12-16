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

## Only what Studio needs in the first version

Version 1 covers browsing a timeline. These are left for later:

- Creating and editing events, including a date field that handles BC and partial dates
- A horizontal timeline, planned for 0.2
- A drawer. On small screens the Card docks below the timeline instead
- GSAP. CSS covers the motion so far, and every install would pay for the extra weight
