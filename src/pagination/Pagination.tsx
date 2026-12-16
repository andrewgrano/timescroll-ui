import { forwardRef, useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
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
    const previousRef = useRef<HTMLButtonElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);
    const pressed = useRef(false);

    // A button disappears on the first and last page. If it had focus, move focus to the
    // button that is left, so keyboard users keep their place.
    useEffect(() => {
      const focusWasLost = document.activeElement === document.body;
      if (pressed.current && focusWasLost) {
        (nextRef.current ?? previousRef.current)?.focus();
      }
      pressed.current = false;
    }, [page]);

    const goTo = (newPage: number) => {
      pressed.current = true;
      onPageChange(newPage);
    };

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        {...props}
        className={['ts-pagination', className].filter(Boolean).join(' ')}
      >
        {page > 1 && (
          <Button
            ref={previousRef}
            className="ts-pagination-previous"
            leadingIcon={<CaretLeftIcon />}
            onClick={() => goTo(page - 1)}
          >
            Previous
          </Button>
        )}
        <span className="ts-pagination-index" role="status">
          <span aria-hidden="true">
            {page} / {count}
          </span>
          <span className="ts-pagination-spoken">
            {page} of {count}
          </span>
        </span>
        {page < count && (
          <Button
            ref={nextRef}
            className="ts-pagination-next"
            trailingIcon={<CaretRightIcon />}
            onClick={() => goTo(page + 1)}
          >
            Next
          </Button>
        )}
      </nav>
    );
  },
);
Pagination.displayName = 'Pagination';
