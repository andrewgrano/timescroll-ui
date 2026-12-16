import type { Meta, StoryObj } from '@storybook/react-vite';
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
