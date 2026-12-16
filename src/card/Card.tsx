import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Button } from '../button/Button';
import { CloseIcon } from '../icons';

const classNames = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ');

export type CardProps = ComponentPropsWithoutRef<'article'>;

/** Fills its parent. Give it a height and the body takes up the space that is left. */
export const Card = forwardRef<HTMLElement, CardProps>(({ className, ...props }, ref) => (
  <article ref={ref} {...props} className={classNames('ts-card', className)} />
));
Card.displayName = 'Card';

export type CardHeaderProps = Omit<
  ComponentPropsWithoutRef<'header'>,
  'title' | 'children'
> & {
  title: ReactNode;
  /** Small text above the title. */
  eyebrow?: ReactNode;
  /** Shows a close button that calls this when pressed. */
  onClose?: () => void;
};

export const CardHeader = forwardRef<HTMLElement, CardHeaderProps>(
  ({ title, eyebrow, onClose, className, ...props }, ref) => (
    <header ref={ref} {...props} className={classNames('ts-card-header', className)}>
      <div className="ts-card-header-text">
        {eyebrow && <p className="ts-card-eyebrow">{eyebrow}</p>}
        <h2 className="ts-card-header-title">{title}</h2>
      </div>
      {onClose && (
        <Button
          aria-label="Close"
          leadingIcon={<CloseIcon />}
          onClick={() => onClose()}
        />
      )}
    </header>
  ),
);
CardHeader.displayName = 'CardHeader';

export type CardBodyProps = ComponentPropsWithoutRef<'div'>;

export const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} {...props} className={classNames('ts-card-body', className)} />
  ),
);
CardBody.displayName = 'CardBody';

export type CardTitleProps = ComponentPropsWithoutRef<'div'> & {
  /** Highlighted text under the title, such as a date. */
  meta?: ReactNode;
  /** Quieter text after the meta, such as "161 years ago". */
  secondaryMeta?: ReactNode;
};

/** The main heading inside the body, with a line under it. */
export const CardTitle = forwardRef<HTMLDivElement, CardTitleProps>(
  ({ meta, secondaryMeta, className, children, ...props }, ref) => (
    <div ref={ref} {...props} className={classNames('ts-card-title', className)}>
      <h3 className="ts-card-title-text">{children}</h3>
      {(meta || secondaryMeta) && (
        <p className="ts-card-meta">
          {meta && <span>{meta}</span>}{' '}
          {secondaryMeta && (
            <span className="ts-card-meta-secondary">{secondaryMeta}</span>
          )}
        </p>
      )}
    </div>
  ),
);
CardTitle.displayName = 'CardTitle';

export type CardFooterProps = ComponentPropsWithoutRef<'footer'>;

export const CardFooter = forwardRef<HTMLElement, CardFooterProps>(
  ({ className, ...props }, ref) => (
    <footer ref={ref} {...props} className={classNames('ts-card-footer', className)} />
  ),
);
CardFooter.displayName = 'CardFooter';
