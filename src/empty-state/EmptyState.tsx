import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type EmptyStateProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> & {
  /** What is missing, such as "No events yet". */
  title: ReactNode;
  /** What to do about it. */
  children?: ReactNode;
  /** A button that fixes it, such as Add event. */
  action?: ReactNode;
};

/** Takes the place of a list that has nothing in it yet. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ title, children, action, className, ...props }, ref) => (
    <div
      ref={ref}
      {...props}
      className={['ts-empty-state', className].filter(Boolean).join(' ')}
    >
      <div className="ts-empty-state-text">
        <p className="ts-empty-state-title">{title}</p>
        {children && <div className="ts-empty-state-message">{children}</div>}
      </div>
      {action}
    </div>
  ),
);
EmptyState.displayName = 'EmptyState';
