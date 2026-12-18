import { create } from 'storybook/theming';

// Storybook's own look, with the name of the package at the top of the sidebar.
const brand = {
  brandTitle: 'TimeScroll UI',
  brandUrl: 'https://github.com/andrewgrano/timescroll-ui',
  brandTarget: '_blank',
};

export const themes = {
  light: create({ base: 'light', ...brand }),
  dark: create({ base: 'dark', ...brand }),
};
