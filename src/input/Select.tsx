'use client';

import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { useFieldControl } from '../field/Field';
import { ChevronDownIcon } from '../icons';

export type SelectProps = ComponentPropsWithoutRef<'select'>;

/**
 * A native select with TimeScroll styles. The chevron needs a wrapper, so `className` and
 * `style` go on the wrapper to size and place it, and everything else, including the ref, goes
 * on the select.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, style, ...props }, ref) => (
    <span className={['ts-select', className].filter(Boolean).join(' ')} style={style}>
      <select
        ref={ref}
        {...useFieldControl(props)}
        className="ts-control ts-select-control"
      />
      <ChevronDownIcon className="ts-select-icon" />
    </span>
  ),
);
Select.displayName = 'Select';
