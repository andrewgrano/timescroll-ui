# TimeScroll UI

A React design system for building timelines.

**[See it working in the docs](https://andrewgrano.github.io/timescroll-ui/)** ·
**[Usage guide](https://github.com/andrewgrano/timescroll-ui/blob/main/USAGE.md)**, also in the
package as `USAGE.md`

Designed and directed by [andrewgrano](https://github.com/andrewgrano), built with Claude
Code. The reasoning behind the main choices is in [DECISIONS.md](https://github.com/andrewgrano/timescroll-ui/blob/main/DECISIONS.md).

## What makes it different

- **Plain CSS.** No Tailwind or styling library. Class names are readable and start with `ts-`.
- **Easy to customize.** Every style sits in a cascade layer, so your own CSS always wins.
- **Light and dark built in.** It follows the system setting, or you can set `data-theme`.
- **Tokens come first.** [`tokens/tokens.json`](https://github.com/andrewgrano/timescroll-ui/blob/main/tokens/tokens.json) is the single source
  for color, type, spacing and motion. It follows the
  [Design Tokens Community Group format](https://www.designtokens.org/).

## Install

```bash
npm install @timescroll/ui
```

It works with React 18 and 19, and with Next.js.

## Use

```tsx
import { useState } from 'react';
import { Timeline } from '@timescroll/ui';
import '@timescroll/ui/styles.css';

const events = [
  {
    id: 'caesar',
    title: 'Assassination of Caesar',
    date: { year: -44, month: 3, day: 15 },
  },
  { id: 'vesuvius', title: 'Eruption of Vesuvius', date: { year: 79 } },
];

const App = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <div style={{ height: 600 }}>
      <Timeline
        events={events}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
      />
    </div>
  );
};
```

For dates, zoom, a card for the selected event, themes and custom styles, see
[USAGE.md](https://github.com/andrewgrano/timescroll-ui/blob/main/USAGE.md). It's written for
people and for AI coding tools.

## Develop

You need the Node version in `.nvmrc` and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm storybook
```

| Command          | What it does                                     |
| ---------------- | ------------------------------------------------ |
| `pnpm storybook` | Runs the docs at http://localhost:6006           |
| `pnpm tokens`    | Regenerates the CSS variables from `tokens.json` |
| `pnpm test`      | Runs the tests                                   |
| `pnpm check`     | Runs the types, lint, tests and package build    |
| `pnpm changeset` | Describes a change for the release notes         |

### Release

A pull request that changes the package includes a changeset. Once it is merged, GitHub opens a
pull request named "Release" with the new version and its notes. Merging that one publishes to
npm. The docs update whenever `main` changes.

## License

MIT
