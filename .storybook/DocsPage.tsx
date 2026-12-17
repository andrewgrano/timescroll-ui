import { DocsContainer, type DocsContainerProps } from '@storybook/addon-docs/blocks';
import { useEffect, useState, type PropsWithChildren } from 'react';
import { addons } from 'storybook/preview-api';
import { themes } from './theme';

type Theme = 'system' | 'light' | 'dark';

const query = matchMedia('(prefers-color-scheme: dark)');

const readTheme = (): Theme => {
  const channel = addons.getChannel();
  const [event] = channel.last('globalsUpdated') ?? channel.last('setGlobals') ?? [];
  return event?.globals?.theme ?? 'system';
};

/** Makes the docs pages follow the theme menu, the same way the examples on them do. */
export const DocsPage = (props: PropsWithChildren<DocsContainerProps>) => {
  const [theme, setTheme] = useState(readTheme);
  const [systemIsDark, setSystemIsDark] = useState(query.matches);

  useEffect(() => {
    const channel = addons.getChannel();
    const update = () => setTheme(readTheme());
    const updateSystem = () => setSystemIsDark(query.matches);
    channel.on('globalsUpdated', update);
    query.addEventListener('change', updateSystem);
    return () => {
      channel.off('globalsUpdated', update);
      query.removeEventListener('change', updateSystem);
    };
  }, []);

  // Pages without examples need this too.
  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  const isDark = theme === 'system' ? systemIsDark : theme === 'dark';
  return <DocsContainer {...props} theme={isDark ? themes.dark : themes.light} />;
};
