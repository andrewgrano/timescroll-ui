import type { Preview } from '@storybook/react-vite';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '../src/styles/index.css';
import '../stories/docs.css';
import { DocsPage } from './DocsPage';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          { value: 'system', title: 'System theme' },
          { value: 'light', title: 'Light theme', icon: 'sun' },
          { value: 'dark', title: 'Dark theme', icon: 'moon' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'system' },
  decorators: [
    (Story, { globals, viewMode }) => {
      // The same thing an app does: set or remove one attribute.
      const root = document.documentElement;
      if (globals.theme === 'system') delete root.dataset.theme;
      else root.dataset.theme = globals.theme;
      return viewMode === 'docs' ? (
        <div className="doc-canvas">
          <Story />
        </div>
      ) : (
        <Story />
      );
    },
  ],
  parameters: {
    backgrounds: { disable: true },
    a11y: { test: 'error' },
    docs: { container: DocsPage },
    options: {
      storySort: { order: ['Introduction', 'How it was built', 'Tokens', 'Components'] },
    },
  },
};

export default preview;
