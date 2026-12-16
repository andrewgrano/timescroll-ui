import type { Meta, StoryObj } from '@storybook/react-vite';
import * as icons from '.';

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

/** Icons are hidden from screen readers unless you give them a name. */
export const Named: Story = {
  args: { 'aria-label': 'Shared with your team' },
};
