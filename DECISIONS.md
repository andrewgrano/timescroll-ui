# Decisions

Why TimeScroll UI works the way it does. Newest decisions go at the bottom.

## Tokens live in code, not Figma

`tokens/tokens.json` is the source of truth and Figma is updated to match. A change is
then reviewed, tested and versioned like any other code. Style Dictionary turns the file
into CSS variables. It is free and runs locally.

## Plain CSS with a prefix

Components use ordinary class names such as `.ts-button`. CSS Modules would prevent name
clashes automatically, but they hide class names behind generated ones. Readable names
make the system easier to customize and learn from. The cost is that class names are
public, so renaming one is a breaking change.

## Styles sit in a cascade layer

Everything is inside `@layer timescroll`. An app's normal CSS beats a layer, so nobody
needs `!important` to override a component.

## Light and dark use `light-dark()`

Each color variable holds both values, which matches how the colors are set up in Figma.
The system setting decides by default and `data-theme` overrides it on any element, so no
theme provider is needed. The cost is that browsers from before mid-2024 are not supported.

## The raw palette is private

`neutral.500` and the other raw colors are in `tokens.json` but not in the CSS. Only
colors with a purpose, such as `--ts-text-secondary`, are available. A component cannot
pick a color that ignores the theme.

## Text is sized in rem, everything else in px

Text grows when someone raises their browser's font size. Hairlines, ticks and spacing
stay crisp.

## Muted text has limited backgrounds

In dark, `--ts-text-muted` reaches 4.41:1 on the lighter surfaces, just short of the
4.5:1 minimum. It is only for `stage`, `panel`, `chip` and `nav`.

## Only what Studio needs in the first version

Version 1 covers browsing a timeline. These are left for later:

- Creating and editing events, including a date field that handles BC and partial dates
- A horizontal timeline, planned for 0.2
- A drawer. On small screens the Card docks below the timeline instead
- GSAP. CSS covers the motion so far, and every install would pay for the extra weight
