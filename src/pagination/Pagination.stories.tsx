import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination, type PaginationProps } from './Pagination';

const Example = ({ page: firstPage, ...props }: PaginationProps) => {
  const [page, setPage] = useState(firstPage);
  return <Pagination {...props} page={page} onPageChange={setPage} />;
};

/**
 * Previous is disabled on the first page and Next on the last. They keep their place, and can
 * still be reached with the keyboard.
 */
const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { page: 1, count: 7, onPageChange: () => {} },
  render: (args) => (
    <div className="doc-narrow">
      <Example key={args.page} {...args} />
    </div>
  ),
} satisfies Meta<typeof Pagination>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
