import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import { addons } from 'storybook/manager-api';
import { themes } from './theme';

// The frame around the docs follows the system. The theme menu changes the docs themselves.
const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

addons.setConfig({ theme: isDark ? themes.dark : themes.light });
