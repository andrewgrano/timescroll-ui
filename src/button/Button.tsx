import {
  cloneElement,
  forwardRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react';

type BaseProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'children' | 'disabled' | 'type'
> & {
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

/** A link can't be disabled and has no button type. */
type ElementProps =
  | (Pick<ComponentPropsWithoutRef<'button'>, 'disabled' | 'type'> & {
      render?: undefined;
    })
  | {
      /**
       * A link to use in place of the button, for going to another page:
       * `render={<Link to="/signup" />}` or `render={<a href="/signup" />}`. It gets the
       * button's styles, icons and text. Put its `ref` on the link itself.
       */
      render: ReactElement<{ className?: string; style?: CSSProperties }>;
      disabled?: undefined;
      type?: undefined;
    };

export type ButtonProps = BaseProps & NameProps & ElementProps;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      leadingIcon,
      trailingIcon,
      className,
      children,
      type = 'button',
      render,
      style,
      ...props
    },
    ref,
  ) => {
    const shared = {
      ...props,
      className: ['ts-button', render?.props.className, className]
        .filter(Boolean)
        .join(' '),
      style: render?.props.style ? { ...render.props.style, ...style } : style,
      'data-variant': variant,
      'data-icon-only': children === undefined ? '' : undefined,
    };

    if (render) {
      // Passing an empty ref would remove the one on the link.
      const linkProps = ref ? { ...shared, ref } : shared;
      return cloneElement(render, linkProps, leadingIcon, children, trailingIcon);
    }

    return (
      <button ref={ref} type={type} {...shared}>
        {leadingIcon}
        {children}
        {trailingIcon}
      </button>
    );
  },
);
Button.displayName = 'Button';
