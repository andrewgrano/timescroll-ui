'use client';

import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { useFieldControl } from '../field/Field';

export type CheckboxProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children'
> & {
  /** The label beside the box. Pressing it also checks the box. */
  children: NonNullable<ReactNode>;
};

/**
 * A native checkbox with its label. `className` and `style` go on the label around both, and
 * everything else, including the ref, goes on the checkbox.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, style, children, ...props }, ref) => (
    <label className={['ts-checkbox', className].filter(Boolean).join(' ')} style={style}>
      <input
        ref={ref}
        {...useFieldControl(props)}
        type="checkbox"
        className="ts-checkbox-control"
      />
      <svg className="ts-checkbox-check" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4 8.25 6.75 11 12 5.25" />
      </svg>
      <span>{children}</span>
    </label>
  ),
);
Checkbox.displayName = 'Checkbox';
