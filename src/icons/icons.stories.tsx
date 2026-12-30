import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/Button';
import * as icons from '.';

/**
 * Screen readers skip icons, because the text next to them usually says the same thing.
 *
 * If an icon stands alone and means something, give it a name:
 *
 * ```tsx
 * <ShareIcon aria-label="Shared with your team" />
 * ```
 *
 * In a button with no text, put the `aria-label` on the button instead.
 */
const meta = {
  title: 'Components/Icons',
  component: icons.ShareIcon,
  tags: ['autodocs'],
} satisfies Meta<typeof icons.ShareIcon>;
export default meta;

type Story = StoryObj<typeof meta>;

/** Icons take the color of the text around them. */
export const AllIcons: Story = {
  render: () => (
    <ul className="doc-icons">
      {Object.entries(icons).map(([name, Icon]) => (
        <li className="doc-icon" key={name}>
          <Icon />
          <span className="doc-name">{name}</span>
        </li>
      ))}
    </ul>
  ),
};

/**
 * Buttons take any element as an icon. Give your own SVG the `ts-icon` class to match the size,
 * line weight and color of the others. Draw it on a 16 by 16 grid.
 */
export const YourOwnIcon: Story = {
  render: () => (
    <Button
      leadingIcon={
        <svg className="ts-icon" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="7" cy="7" r="4" />
          <path d="m10 10 3 3" />
        </svg>
      }
    >
      Search
    </Button>
  ),
};
