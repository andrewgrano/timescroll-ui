'use client';

import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';

export type DialogProps = Omit<
  ComponentPropsWithoutRef<'dialog'>,
  'open' | 'title' | 'children'
> & {
  /** Whether the dialog shows. */
  open: boolean;
  /**
   * Called with false when someone presses Escape or clicks outside the dialog. The dialog
   * stays open until `open` changes, so the app can ask first, such as "Discard changes?".
   */
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  /** The message or the form. It scrolls when the dialog is taller than the screen. */
  children: ReactNode;
  /**
   * The buttons, in the order Cancel, then the main action. A destructive button placed first
   * sits on the left.
   */
  footer?: ReactNode;
  /** Regular for a message, wide for a form. A wide dialog fills small screens. */
  size?: 'regular' | 'wide';
};

/** A modal dialog. It keeps the focus inside, and puts it back where it was on close. */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(
  (
    {
      open,
      onOpenChange,
      title,
      children,
      footer,
      size = 'regular',
      className,
      ...props
    },
    ref,
  ) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    useImperativeHandle(ref, () => dialogRef.current as HTMLDialogElement);
    const bodyRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    useEffect(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (open && !dialog.open) {
        dialog.showModal();
        // Browsers focus the body when it scrolls, so move on to the form's first field.
        if (document.activeElement === bodyRef.current) {
          bodyRef.current
            ?.querySelector<HTMLElement>(
              ':is(input:not([type="hidden"]), select, textarea):not(:disabled)',
            )
            ?.focus();
        }
      }
      if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...props}
        className={['ts-dialog', className].filter(Boolean).join(' ')}
        data-size={size}
        onCancel={(event) => {
          // The app decides when the dialog closes.
          event.preventDefault();
          onOpenChange(false);
          props.onCancel?.(event);
        }}
        onClick={(event) => {
          // The dialog's content covers all of it, so a click on the dialog itself is a click on
          // the backdrop.
          if (event.target === event.currentTarget) onOpenChange(false);
          props.onClick?.(event);
        }}
      >
        <div className="ts-dialog-content">
          <header className="ts-dialog-header">
            <h2 id={titleId} className="ts-dialog-title">
              {title}
            </h2>
          </header>
          <div ref={bodyRef} className="ts-dialog-body">
            {children}
          </div>
          {footer && <footer className="ts-dialog-footer">{footer}</footer>}
        </div>
      </dialog>
    );
  },
);
Dialog.displayName = 'Dialog';
