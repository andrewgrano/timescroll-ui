import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination, type PaginationProps } from './Pagination';

const Example = ({ page: firstPage, ...props }: PaginationProps) => {
  const [page, setPage] = useState(firstPage);
  return <Pagination {...props} page={page} onPageChange={setPage} />;
};

const meta = {
  title: 'Components/Pagination',
  component: Pagination,
  tags: ['autodocs'],
  args: { page: 3, count: 7, onPageChange: () => {} },
  render: (args) => (
    <div className="doc-narrow">
      <Example key={args.page} {...args} />
    </div>
  ),
} satisfies Meta<typeof Pagination>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Middle: Story = {};

/** Previous is disabled, but keeps its place and can still be reached with the keyboard. */
export const FirstPage: Story = { args: { page: 1 } };

export const LastPage: Story = { args: { page: 7 } };
