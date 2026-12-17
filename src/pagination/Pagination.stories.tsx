import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from './Pagination';

/**
 * Previous is disabled on the first page and Next on the last. They keep their place, and can
 * still be reached with the keyboard.
 */
const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { page: 1, count: 7, onPageChange: () => {} },
} satisfies Meta<typeof Pagination>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  argTypes: { page: { control: false } },
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return (
      <div className="doc-narrow">
        <Pagination {...args} page={page} onPageChange={setPage} />
      </div>
    );
  },
};
