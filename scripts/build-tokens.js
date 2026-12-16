// Turns tokens/tokens.json into src/styles/tokens.css.
// Run with `pnpm tokens`.
import { readFile } from 'node:fs/promises';
import StyleDictionary from 'style-dictionary';

const DARK = 'timescroll.dark';
const REM = 16;

const rawTokens = JSON.parse(
  await readFile(new URL('../tokens/tokens.json', import.meta.url), 'utf8'),
);

const round = (n) => Number(n.toFixed(4));
const px = (dimension) => `${dimension.value}px`;
const rem = (dimension) => `${round(dimension.value / REM)}rem`;
/** Builds a variable name. Palette colors drop the group: color.neutral.800 is --ts-neutral-800. */
const varName = (path) =>
  `--ts-${(path[0] === 'color' ? path.slice(1) : path).join('-')}`;

/** Turns a reference such as "{color.neutral.900}" into "var(--ts-neutral-900)". */
const varReference = (reference) => `var(${varName(reference.slice(1, -1).split('.'))})`;

const fontFamily = (families) =>
  families.map((name) => (name.includes(' ') ? `"${name}"` : name)).join(', ');

/** Reads a reference such as "{color.neutral.900}" out of the raw token file. */
const readReference = (reference) => {
  const token = reference
    .slice(1, -1)
    .split('.')
    .reduce((node, key) => node?.[key], rawTokens);
  if (!token) throw new Error(`Unknown token reference: ${reference}`);
  return token.$value;
};

/** Returns the CSS declarations for one token. */
const declarations = (token) => {
  const name = varName(token.path);
  const value = token.$value;
  const group = token.path[0];

  switch (token.$type) {
    case 'color': {
      // Palette colors are the same in both themes.
      if (group === 'color') return [[name, value]];
      const light = token.original.$value;
      const dark = token.original.$extensions?.[DARK];
      if (!dark) throw new Error(`${token.path.join('.')} has no dark value`);
      // Throws if either color is missing from the palette.
      [light, dark].forEach(readReference);
      return [
        [
          name,
          light === dark
            ? varReference(light)
            : `light-dark(${varReference(light)}, ${varReference(dark)})`,
        ],
      ];
    }
    case 'dimension':
      // Text sizes use rem so they follow the reader's browser font size.
      return [[name, group === 'font-size' ? rem(value) : px(value)]];
    case 'fontFamily':
      return [[name, fontFamily(value)]];
    case 'typography': {
      const raw = token.original.$value;
      const size = readReference(raw.fontSize);
      const lineHeight = round(raw.lineHeight.value / size.value);
      const result = [
        [
          name,
          `${raw.fontWeight} ${varReference(raw.fontSize)} / ${lineHeight} ${varReference(raw.fontFamily)}`,
        ],
      ];
      // The CSS `font` shorthand cannot hold letter spacing, so it gets its own variable.
      if (raw.letterSpacing.value !== 0) {
        result.push([
          `${name}-letter-spacing`,
          `${round(raw.letterSpacing.value / size.value)}em`,
        ]);
      }
      return result;
    }
    case 'duration':
      return [[name, `${value.value}${value.unit}`]];
    case 'cubicBezier':
      return [[name, `cubic-bezier(${value.join(', ')})`]];
    default:
      throw new Error(`No CSS output for token type "${token.$type}"`);
  }
};

StyleDictionary.registerTransform({
  name: 'timescroll/name',
  type: 'name',
  transform: (token) => varName(token.path),
});

StyleDictionary.registerFormat({
  name: 'timescroll/css',
  format: ({ dictionary }) => {
    const lines = dictionary.allTokens.flatMap((token) =>
      declarations(token).map(([name, value]) => `    ${name}: ${value};`),
    );
    const durations = dictionary.allTokens
      .filter((token) => token.$type === 'duration')
      .map((token) => `      ${varName(token.path)}: 0ms;`);

    return `/* Generated from tokens/tokens.json by \`pnpm tokens\`. Do not edit. */
@layer timescroll {
  :root {
    /* Follow the system setting unless data-theme says otherwise. */
    color-scheme: light dark;

${lines.join('\n')}
  }

  [data-theme='light'] {
    color-scheme: light;
  }

  [data-theme='dark'] {
    color-scheme: dark;
  }

  @media (prefers-reduced-motion: reduce) {
    :root {
${durations.join('\n')}
    }
  }
}
`;
  },
});

const dictionary = new StyleDictionary({
  source: ['tokens/tokens.json'],
  platforms: {
    css: {
      transforms: ['timescroll/name'],
      files: [{ destination: 'src/styles/tokens.css', format: 'timescroll/css' }],
    },
  },
});

await dictionary.buildAllPlatforms();
