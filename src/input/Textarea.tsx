'use client';

import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { useFieldControl } from '../field/Field';

export type TextareaProps = ComponentPropsWithoutRef<'textarea'>;

/** A text box for a few lines. It can be made taller, not wider. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 2, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      {...useFieldControl(props)}
      className={['ts-control', 'ts-textarea', className].filter(Boolean).join(' ')}
    />
  ),
);
Textarea.displayName = 'Textarea';
