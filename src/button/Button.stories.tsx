import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  CaretRightIcon,
  CloseIcon,
  ExternalLinkIcon,
  MenuIcon,
  PlusIcon,
  ShareIcon,
} from '../icons';
import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'destructive'],
    },
    children: { control: 'text' },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
    render: { control: false },
  },
  args: { children: 'Share', variant: 'secondary' },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="doc-inline">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
      <Button variant="destructive">Delete</Button>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div className="doc-inline">
      <Button variant="primary" leadingIcon={<PlusIcon />}>
        New event
      </Button>
      <Button leadingIcon={<ShareIcon />}>Share</Button>
      <Button trailingIcon={<CaretRightIcon />}>Next</Button>
    </div>
  ),
};

/** Leave out the text for a square button. It needs an `aria-label`, and TypeScript checks for it. */
export const IconOnly: Story = {
  render: () => (
    <div className="doc-inline">
      <Button aria-label="Open menu" leadingIcon={<MenuIcon />} />
      <Button aria-label="Close" leadingIcon={<CloseIcon />} />
      <Button variant="primary" aria-label="New event" leadingIcon={<PlusIcon />} />
    </div>
  ),
};

/**
 * When it goes to another page, use `render` with a link: a plain `<a>` or your router's own.
 * People can then open it in a new tab. When it does something on the page, leave `render` out.
 */
export const AsLink: Story = {
  render: () => (
    <div className="doc-inline">
      <Button variant="primary" render={<a href="#signup" />}>
        Create account
      </Button>
      <Button render={<a href="#signin" />}>Sign in</Button>
      <Button
        aria-label="View timeline"
        leadingIcon={<ExternalLinkIcon />}
        render={<a href="#view" />}
      />
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div className="doc-inline">
      <Button variant="primary" disabled>
        Save
      </Button>
      <Button disabled>Cancel</Button>
    </div>
  ),
};
