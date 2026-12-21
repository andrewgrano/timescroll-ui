import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../button/Button';
import { PlusIcon } from '../icons';
import { EmptyState } from './EmptyState';

/** Takes the place of a list with nothing in it, and says what to do next. */
const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],
  args: {
    title: 'No events yet',
    children: 'Add the first event to start your timeline.',
  },
} satisfies Meta<typeof EmptyState>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithAction: Story = {
  args: {
    action: (
      <Button variant="primary" leadingIcon={<PlusIcon />}>
        Add event
      </Button>
    ),
  },
};
