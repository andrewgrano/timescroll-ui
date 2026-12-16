import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tokens from '../tokens/tokens.json';

const css = readFileSync('src/styles/tokens.css', 'utf8');

const valueOf = (name: string) => {
  const match = css.match(new RegExp(`${name}: (.+);`));
  if (!match?.[1]) throw new Error(`${name} is missing from tokens.css`);
  return match[1];
};

/** Returns the hex value of a color token in one theme. */
const color = (name: string, theme: 'light' | 'dark') => {
  const palette = valueOf(name).match(/--ts-[a-z]+-\d+/g) ?? [];
  return valueOf((theme === 'dark' ? palette.at(-1) : palette[0]) ?? name);
};

const luminance = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('generated CSS', () => {
  it('includes every palette color', () => {
    const { neutral, brass, red } = tokens.color;
    for (const [ramp, steps] of Object.entries({ neutral, brass, red })) {
      for (const [step, { $value }] of Object.entries(steps)) {
        expect(valueOf(`--ts-${ramp}-${step}`)).toBe($value.hex);
      }
    }
  });

  it('keeps the two ways each palette color is written in step', () => {
    const { neutral, brass, red } = tokens.color;
    for (const { $value } of [neutral, brass, red].flatMap((ramp) =>
      Object.values(ramp),
    )) {
      const hex = $value.components
        .map((part) =>
          Math.round(part * 255)
            .toString(16)
            .padStart(2, '0'),
        )
        .join('');
      expect(`#${hex}`).toBe($value.hex);
    }
  });

  it('gives purpose colors a light and a dark value', () => {
    expect(valueOf('--ts-text-primary')).toBe(
      'light-dark(var(--ts-neutral-800), var(--ts-neutral-200))',
    );
  });

  it('sizes text in rem so it follows the browser font size', () => {
    expect(valueOf('--ts-font-size-md')).toBe('0.9375rem');
  });

  it('turns motion off when the reader prefers reduced motion', () => {
    const reduced = css.slice(css.indexOf('prefers-reduced-motion'));
    for (const name of Object.keys(tokens.duration).filter(
      (key) => !key.startsWith('$'),
    )) {
      expect(reduced).toContain(`--ts-duration-${name}: 0ms;`);
    }
  });
});

describe.each(['light', 'dark'] as const)('text contrast in the %s theme', (theme) => {
  const surfaces = ['stage', 'panel', 'subtle'];
  const pairs = [
    ...['primary', 'secondary', 'accent'].flatMap((text) =>
      surfaces.map((bg) => [`--ts-text-${text}`, `--ts-bg-${bg}`]),
    ),
    // Muted text is not for bg-subtle. See DECISIONS.md.
    ...['stage', 'panel'].map((bg) => ['--ts-text-muted', `--ts-bg-${bg}`]),
  ] as [string, string][];

  it.each(pairs)('%s on %s is at least 4.5:1', (text, background) => {
    expect(contrast(color(text, theme), color(background, theme))).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});

// Button colors that are not tokens. Once Button exists, read these from its CSS instead.
describe('button text contrast', () => {
  const buttons = [
    ['primary', 'light', '--ts-neutral-200', [800, 700, 600]],
    ['primary', 'dark', '--ts-neutral-900', [200, 300, 400]],
    ['secondary', 'light', '--ts-text-primary', [100, 200, 300]],
    ['secondary', 'dark', '--ts-text-primary', [700, 600, 800]],
  ] as const;

  const cases = buttons.flatMap(([variant, theme, text, steps]) =>
    steps.map((step) => [variant, theme, text, `--ts-neutral-${step}`] as const),
  );

  it.each(cases)('%s in %s: %s on %s is at least 4.5:1', (_, theme, text, background) => {
    expect(contrast(color(text, theme), valueOf(background))).toBeGreaterThanOrEqual(4.5);
  });
});
