# TimeScroll UI

A React design system for building timelines.

> **Early development.** The design tokens, Button, icons, Card and Pagination are ready.
> Timeline is next. Nothing is published to npm yet.

Designed and directed by [andrewgrano](https://github.com/andrewgrano), built with Claude
Code. The reasoning behind the main choices is in [DECISIONS.md](./DECISIONS.md).

## What makes it different

- **Plain CSS.** No Tailwind or styling library. Class names are readable and start with `ts-`.
- **Easy to customize.** Every style sits in a cascade layer, so your own CSS always wins.
- **Light and dark built in.** It follows the system setting, or you can set `data-theme`.
- **Tokens come first.** [`tokens/tokens.json`](./tokens/tokens.json) is the single source
  for color, type, spacing and motion. It follows the
  [Design Tokens Community Group format](https://www.designtokens.org/).

## Use

```tsx
import { Button, ShareIcon } from '@timescroll/ui';
import '@timescroll/ui/styles.css';

<Button leadingIcon={<ShareIcon />}>Share</Button>;
```

## Develop

You need the Node version in `.nvmrc` and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm storybook
```

| Command          | What it does                                       |
| ---------------- | -------------------------------------------------- |
| `pnpm storybook` | Runs the docs at http://localhost:6006             |
| `pnpm tokens`    | Regenerates the CSS variables from `tokens.json`   |
| `pnpm test`      | Runs the tests                                     |
| `pnpm check`     | Runs everything CI runs: types, lint, tests, build |

## License

MIT
