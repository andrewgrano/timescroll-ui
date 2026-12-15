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
  const hexes = valueOf(name).match(/#[0-9a-f]{6}/g) ?? [];
  return (theme === 'dark' ? hexes.at(-1) : hexes[0]) ?? '';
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
  it('keeps the raw palette private', () => {
    expect(css).not.toContain('--ts-color-');
    expect(Object.keys(tokens.color)).toContain('neutral');
  });

  it('gives colors a light and a dark value', () => {
    expect(valueOf('--ts-text-primary')).toBe('light-dark(#121416, #f2ede4)');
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
  const surfaces = ['stage', 'panel', 'subtle', 'tile', 'chip', 'chip-active', 'nav'];
  const pairs = [
    ...['primary', 'secondary', 'accent'].flatMap((text) =>
      surfaces.map((bg) => [`--ts-text-${text}`, `--ts-bg-${bg}`]),
    ),
    // Muted text is only for these surfaces. See its description in tokens.json.
    ...['stage', 'panel', 'chip', 'nav'].map((bg) => [
      '--ts-text-muted',
      `--ts-bg-${bg}`,
    ]),
    ...['primary', 'secondary'].flatMap((type) =>
      ['bg', 'bg-hover', 'bg-pressed'].map((bg) => [
        `--ts-button-${type}-fg`,
        `--ts-button-${type}-${bg}`,
      ]),
    ),
  ] as [string, string][];

  it.each(pairs)('%s on %s is at least 4.5:1', (text, background) => {
    expect(contrast(color(text, theme), color(background, theme))).toBeGreaterThanOrEqual(
      4.5,
    );
  });
});
