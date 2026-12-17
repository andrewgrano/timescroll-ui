import { create } from 'storybook/theming';
import tokens from '../tokens/tokens.json';

const { neutral, brass } = tokens.color;

/** Storybook needs plain values, so these come from the tokens instead of CSS variables. */
const createTheme = (base: 'light' | 'dark') => {
  const pick = (light: { $value: { hex: string } }, dark: { $value: { hex: string } }) =>
    (base === 'light' ? light : dark).$value.hex;

  const stage = pick(neutral[200], neutral[900]);
  const panel = pick(neutral[100], neutral[800]);
  const subtle = pick(neutral[200], neutral[700]);
  const text = pick(neutral[800], neutral[200]);
  const mutedText = pick(neutral[500], neutral[300]);
  const accent = pick(brass[700], brass[500]);
  const border = pick(neutral[300], neutral[600]);

  return create({
    base,
    brandTitle: 'TimeScroll UI',
    brandUrl: 'https://github.com/andrewgrano/timescroll-ui',
    brandTarget: '_blank',

    fontBase: '"IBM Plex Sans", system-ui, sans-serif',
    fontCode: '"IBM Plex Mono", ui-monospace, monospace',

    colorPrimary: accent,
    colorSecondary: accent,

    appBg: stage,
    appContentBg: stage,
    appPreviewBg: stage,
    appHoverBg: subtle,
    appBorderColor: border,
    appBorderRadius: 2,

    textColor: text,
    textInverseColor: panel,
    textMutedColor: mutedText,

    barBg: panel,
    barTextColor: mutedText,
    barHoverColor: accent,
    barSelectedColor: accent,

    buttonBg: panel,
    buttonBorder: border,
    booleanBg: subtle,
    booleanSelectedBg: panel,

    inputBg: panel,
    inputBorder: border,
    inputTextColor: text,
    inputBorderRadius: 2,
  });
};

export const themes = { light: createTheme('light'), dark: createTheme('dark') };
