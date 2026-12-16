export default {
  extends: ['stylelint-config-standard'],
  ignoreFiles: ['dist/**', 'src/styles/tokens.css'],
  rules: {
    // Colors come from tokens only.
    'color-no-hex': [
      true,
      { message: 'Use a --ts- color token instead of a hex value.' },
    ],
    'color-named': [
      'never',
      { message: 'Use a --ts- color token instead of a named color.' },
    ],
    'function-disallowed-list': [
      ['rgb', 'rgba', 'hsl', 'hsla', 'hwb', 'lab', 'lch', 'oklab', 'oklch', 'light-dark'],
      { message: 'Use a --ts- color token instead of a raw color.' },
    ],
    // Public class names and variables always start with ts-.
    'selector-class-pattern': [
      '^ts-[a-z0-9]+(-[a-z0-9]+)*$',
      { message: 'Class names start with ts- and use kebab-case.' },
    ],
    'custom-property-pattern': [
      '^ts-[a-z0-9]+(-[a-z0-9]+)*$',
      { message: 'CSS variables start with --ts- and use kebab-case.' },
    ],
  },
  overrides: [
    {
      // Styles that only dress the docs, never shipped.
      files: ['stories/**/*.css'],
      rules: { 'selector-class-pattern': '^doc-[a-z0-9]+(-[a-z0-9]+)*$' },
    },
  ],
};
