import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './Pagination';

const Example = ({ start, count }: { start: number; count: number }) => {
  const [page, setPage] = useState(start);
  return (
    <>
      <button onClick={() => setPage(count)}>Jump to the end</button>
      <Pagination page={page} count={count} onPageChange={setPage} />
    </>
  );
};

const previous = () => screen.queryByRole('button', { name: 'Previous' });
const next = () => screen.queryByRole('button', { name: 'Next' });

describe('Pagination', () => {
  it('asks the app for the new page and does not change by itself', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={3} count={7} onPageChange={onPageChange} />);
    await user.click(next()!);
    await user.click(previous()!);
    expect(onPageChange.mock.calls).toEqual([[4], [2]]);
    expect(screen.getByText('3 / 7')).toBeInTheDocument();
  });

  it('hides Previous on the first page and Next on the last', () => {
    const { rerender } = render(
      <Pagination page={1} count={2} onPageChange={() => {}} />,
    );
    expect(previous()).not.toBeInTheDocument();
    expect(next()).toBeInTheDocument();

    rerender(<Pagination page={2} count={2} onPageChange={() => {}} />);
    expect(previous()).toBeInTheDocument();
    expect(next()).not.toBeInTheDocument();
  });

  it('shows only the count when there is one page', () => {
    render(<Pagination page={1} count={1} onPageChange={() => {}} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('keeps focus on the button between pages', async () => {
    const user = userEvent.setup();
    render(<Example start={2} count={4} />);
    next()!.focus();
    await user.keyboard('{Enter}');
    expect(next()).toHaveFocus();
  });

  it('moves focus to the button that is left at either end', async () => {
    const user = userEvent.setup();
    render(<Example start={1} count={2} />);
    next()!.focus();
    await user.keyboard('{Enter}');
    expect(previous()).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(next()).toHaveFocus();
  });

  it('leaves focus alone when the app changes the page', async () => {
    const user = userEvent.setup();
    render(<Example start={1} count={4} />);
    const jump = screen.getByRole('button', { name: 'Jump to the end' });
    await user.click(jump);
    expect(jump).toHaveFocus();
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
