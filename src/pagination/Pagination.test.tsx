import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

const Example = ({ start, count }: { start: number; count: number }) => {
  const [page, setPage] = useState(start);
  return <Pagination page={page} count={count} onPageChange={setPage} />;
};

const previous = () => screen.getByRole('button', { name: 'Previous' });
const next = () => screen.getByRole('button', { name: 'Next' });

describe('Pagination', () => {
  it('asks the app for the new page and does not change by itself', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={3} count={7} onPageChange={onPageChange} />);
    await user.click(next());
    await user.click(previous());
    expect(onPageChange.mock.calls).toEqual([[4], [2]]);
    expect(screen.getByText('3 / 7')).toBeInTheDocument();
  });

  it('disables Previous on the first page and Next on the last', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} count={2} onPageChange={onPageChange} />,
    );
    expect(previous()).toHaveAttribute('aria-disabled', 'true');
    expect(next()).toHaveAttribute('aria-disabled', 'false');
    await user.click(previous());

    rerender(<Pagination page={2} count={2} onPageChange={onPageChange} />);
    expect(previous()).toHaveAttribute('aria-disabled', 'false');
    expect(next()).toHaveAttribute('aria-disabled', 'true');
    await user.click(next());

    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('disables both buttons when there is one page', () => {
    render(<Pagination page={1} count={1} onPageChange={() => {}} />);
    expect(previous()).toHaveAttribute('aria-disabled', 'true');
    expect(next()).toHaveAttribute('aria-disabled', 'true');
  });

  it('keeps focus on the button, even at the last page', async () => {
    const user = userEvent.setup();
    render(<Example start={1} count={3} />);
    next().focus();
    await user.keyboard('{Enter}{Enter}{Enter}{Enter}');
    expect(next()).toHaveFocus();
    expect(screen.getByText('3 / 3')).toBeInTheDocument();
  });

  it('says the position in words', () => {
    render(<Pagination page={3} count={7} onPageChange={() => {}} />);
    expect(screen.getByRole('status')).toHaveTextContent('3 of 7');
    expect(screen.getByText('3 / 7')).toHaveAttribute('aria-hidden', 'true');
  });

  it('can be renamed', () => {
    render(<Pagination aria-label="Events" page={1} count={2} onPageChange={() => {}} />);
    expect(screen.getByRole('navigation', { name: 'Events' })).toBeInTheDocument();
  });
});
