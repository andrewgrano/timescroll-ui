'use client';

import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { useFieldControl } from '../field/Field';

export type InputProps = ComponentPropsWithoutRef<'input'>;

/** A one-line text box. Put it in a Field to give it a label. */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      {...useFieldControl(props)}
      className={['ts-control', className].filter(Boolean).join(' ')}
    />
  ),
);
Input.displayName = 'Input';
