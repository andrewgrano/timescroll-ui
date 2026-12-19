# TimeScroll UI

React design system for timelines, published as `@timescroll/ui`. Read `DECISIONS.md`
before changing how something works.

## Commands

- `pnpm check` must pass before any commit. It runs tokens, types, lint, tests and build.
- `pnpm storybook` runs the docs on port 6006.
- `pnpm changeset` describes a change for the release notes. Add one when the package changes.
- `pnpm tokens` regenerates `src/styles/tokens.css`. Never edit that file.

## Styles

- Use `--ts-` tokens for every color, font, space, radius and duration. Never write a hex
  value or a named color.
- Prefer colors with a purpose (`--ts-text-primary`). Palette colors (`--ts-neutral-800`)
  don't change with the theme, so using one means choosing a color for both themes.
- A color, size or text style only one component uses goes in its CSS, not in the tokens.
  Write colors as a pair: `light-dark(var(--ts-neutral-700), var(--ts-neutral-300))`.
- `tokens.json` follows the Design Tokens Community Group format (2025.10). Write palette
  colors with both `components` and `hex`.
- When a token changes, update Figma to match, including the variable's CSS name, and
  compare the values. If you can't reach Figma, say so.
- If a token is missing, ask before adding one. Keep the set small.
- Token names describe purpose or scale, never the value (`font-size-md`, not `font-size-15`).
- Color ramps run from 100 to 900, with no 50 or 950.
- Class names start with `ts-`. Component CSS goes inside `@layer timescroll`.
- Variants are data attributes: `.ts-button[data-variant='primary']`.
- Hover, pressed and focus are CSS only, never props.
- No Tailwind, CSS-in-JS or other styling library.

## Components

- Each component has its own directory in `src` with its code, CSS, stories and tests. Export
  it from `src/index.ts` and add its CSS to `src/styles/index.css`.

- Pass native HTML props, `className`, `style` and `ref` through to the root element.
- Support React 18 and 19, so use `forwardRef`.
- Start a component file with `'use client'` if it uses state, effects or refs of its own.
- Values the app controls use a value and an `on…Change` pair: `page` and `onPageChange`.
- Icons are separate components (`ShareIcon`), not `<Icon name="share" />`. They use
  `currentColor`.
- Timeline math in `src/timeline` is plain functions with no React or DOM. Measure along the
  timeline (`position`, `length`), not in `x` or `y`, so a horizontal layout can reuse it.
- Don't add a component, prop or dependency without a clear need.

## Accessibility

- Everything works with a keyboard and has a visible focus style.
- Icon-only buttons need an `aria-label`.
- Text contrast is at least 4.5:1 in both themes. `tests/tokens.test.ts` checks the tokens
  and Button's colors. Extend it when a component has colors of its own.
- Movement uses the duration tokens, which become 0 when reduced motion is on.
