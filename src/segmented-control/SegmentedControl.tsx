'use client';

import { forwardRef, useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type SegmentedControlOption = {
  value: string;
  label: ReactNode;
};

type BaseProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'onChange'> & {
  /**
   * The choices. Options share the width equally and don't wrap, so keep them few and short.
   * For more, or for long labels, use a Select.
   */
  options: readonly SegmentedControlOption[];
  /** The value of the selected option. */
  value: string;
  /** Called with the new value when someone picks an option. */
  onValueChange: (value: string) => void;
  /** Groups the options in a form. A unique name is made up when left out. */
  name?: string;
  disabled?: boolean;
};

/** A group of options needs a name for screen readers. */
type NameProps = { 'aria-label': string } | { 'aria-labelledby': string };

export type SegmentedControlProps = BaseProps & NameProps;

/**
 * One choice from a few, side by side. It is a group of radio buttons underneath, so the arrow
 * keys move between options.
 */
export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  ({ options, value, onValueChange, name, disabled, className, ...props }, ref) => {
    const fallbackName = useId();
    return (
      <div
        ref={ref}
        role="radiogroup"
        {...props}
        className={['ts-segmented-control', className].filter(Boolean).join(' ')}
        data-disabled={disabled ? '' : undefined}
      >
        {options.map((option) => (
          <label
            key={option.value}
            className="ts-segmented-control-option"
            data-selected={option.value === value ? '' : undefined}
          >
            <input
              type="radio"
              className="ts-segmented-control-input"
              name={name ?? fallbackName}
              value={option.value}
              checked={option.value === value}
              disabled={disabled}
              onChange={() => onValueChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    );
  },
);
SegmentedControl.displayName = 'SegmentedControl';
