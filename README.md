# TimeScroll UI

A React design system for building timelines.

> **Early development.** The components are ready. Nothing is published to npm yet.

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

## License

MIT
