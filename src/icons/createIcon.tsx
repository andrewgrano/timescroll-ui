import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type IconProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children'>;

/** Builds one icon component. Shapes are drawn on a 16 by 16 grid. */
export const createIcon = (name: string, shapes: ReactNode) => {
  const Icon = forwardRef<SVGSVGElement, IconProps>(({ className, ...props }, ref) => {
    // Icons are decoration unless they are given a name.
    const isNamed = props['aria-label'] || props['aria-labelledby'];
    return (
      <svg
        ref={ref}
        viewBox="0 0 16 16"
        {...(isNamed ? { role: 'img' } : { 'aria-hidden': true })}
        {...props}
        className={['ts-icon', className].filter(Boolean).join(' ')}
      >
        {shapes}
      </svg>
    );
  });
  Icon.displayName = name;
  return Icon;
};
