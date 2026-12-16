import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { Button } from '../button/Button';
import { CaretLeftIcon, CaretRightIcon } from '../icons';

export type PaginationProps = Omit<ComponentPropsWithoutRef<'nav'>, 'children'> & {
  /** The current page. The first page is 1. */
  page: number;
  /** How many pages there are. */
  count: number;
  /** Called with the new page when someone presses Previous or Next. */
  onPageChange: (page: number) => void;
};

export const Pagination = forwardRef<HTMLElement, PaginationProps>(
  ({ page, count, onPageChange, className, ...props }, ref) => {
    const isFirst = page <= 1;
    const isLast = page >= count;

    // The buttons use aria-disabled because disabled would drop the keyboard focus of
    // someone who just pressed one.
    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        {...props}
        className={['ts-pagination', className].filter(Boolean).join(' ')}
      >
        <Button
          className="ts-pagination-previous"
          leadingIcon={<CaretLeftIcon />}
          aria-disabled={isFirst}
          onClick={() => !isFirst && onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="ts-pagination-index" role="status">
          <span aria-hidden="true">
            {page} / {count}
          </span>
          <span className="ts-pagination-spoken">
            {page} of {count}
          </span>
        </span>
        <Button
          className="ts-pagination-next"
          trailingIcon={<CaretRightIcon />}
          aria-disabled={isLast}
          onClick={() => !isLast && onPageChange(page + 1)}
        >
          Next
        </Button>
      </nav>
    );
  },
);
Pagination.displayName = 'Pagination';
