import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

type BaseProps = Omit<ComponentPropsWithoutRef<'button'>, 'children'> & {
  /**
   * Use primary for the main action in a view, and destructive for an action that deletes
   * something. Defaults to secondary.
   */
  variant?: 'primary' | 'secondary' | 'destructive';
  /** Icon before the text, or on its own when there is no text. */
  leadingIcon?: ReactNode;
  /** Icon after the text. */
  trailingIcon?: ReactNode;
};

/** A button without text needs a name for screen readers. */
type NameProps =
  | { children: NonNullable<ReactNode> }
  | { children?: undefined; 'aria-label': string }
  | { children?: undefined; 'aria-labelledby': string };

export type ButtonProps = BaseProps & NameProps;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      leadingIcon,
      trailingIcon,
      className,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      {...props}
      className={['ts-button', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-icon-only={children === undefined ? '' : undefined}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  ),
);
Button.displayName = 'Button';
