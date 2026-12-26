'use client';

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';

type FieldContextValue = {
  id: string;
  labelId: string;
  setIsGroup: (isGroup: boolean) => void;
  describedBy: string | undefined;
  invalid: boolean;
};

const FieldContext = createContext<FieldContextValue | null>(null);

type ControlProps = {
  id?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentPropsWithoutRef<'input'>['aria-invalid'];
};

/**
 * Connects a control to the Field around it: the label points at it, the helper and error
 * describe it, and an error marks it invalid. Input, Textarea and Select use it. Call it in a
 * control of your own and spread the result on the element that takes focus:
 *
 * ```tsx
 * const ImagePicker = (props: ComponentPropsWithoutRef<'input'>) => (
 *   <input type="file" {...useFieldControl(props)} />
 * );
 * ```
 *
 * Outside a Field it returns the props unchanged.
 */
export const useFieldControl = <P extends ControlProps>(props: P): P => {
  const field = useContext(FieldContext);
  if (!field) return props;
  const describedBy = [props['aria-describedby'], field.describedBy]
    .filter(Boolean)
    .join(' ');
  return {
    ...props,
    id: field.id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
  };
};

type GroupProps = {
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: ComponentPropsWithoutRef<'div'>['aria-invalid'];
};

/**
 * Like `useFieldControl`, for a group such as SegmentedControl. A `<label>` can only point at
 * one control, so the group points at the label instead.
 */
export const useFieldGroup = <P extends GroupProps>(props: P): P => {
  const field = useContext(FieldContext);
  const setIsGroup = field?.setIsGroup;
  useEffect(() => {
    setIsGroup?.(true);
    return () => setIsGroup?.(false);
  }, [setIsGroup]);
  if (!field) return props;
  const isNamed = props['aria-label'] || props['aria-labelledby'];
  const describedBy = [props['aria-describedby'], field.describedBy]
    .filter(Boolean)
    .join(' ');
  return {
    ...props,
    'aria-labelledby': isNamed ? props['aria-labelledby'] : field.labelId,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
  };
};

export type FieldProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /** Names the control. It shows in capitals. */
  label: ReactNode;
  /** A hint below the control. */
  helper?: ReactNode;
  /** What is wrong with the value. It marks the control as invalid. */
  error?: ReactNode;
  /** One Input, Textarea, Select or SegmentedControl. */
  children: ReactNode;
};

/** A label, a control, and optional helper and error text, connected for screen readers. */
export const Field = forwardRef<HTMLDivElement, FieldProps>(
  ({ label, helper, error, children, className, ...props }, ref) => {
    const id = useId();
    const labelId = `${id}-label`;
    const [isGroup, setIsGroup] = useState(false);
    const helperId = helper ? `${id}-helper` : undefined;
    const errorId = error ? `${id}-error` : undefined;
    const describedBy = [helperId, errorId].filter(Boolean).join(' ') || undefined;
    return (
      <div
        ref={ref}
        {...props}
        className={['ts-field', className].filter(Boolean).join(' ')}
      >
        <label id={labelId} className="ts-field-label" htmlFor={isGroup ? undefined : id}>
          {label}
        </label>
        <FieldContext.Provider
          value={{ id, labelId, setIsGroup, describedBy, invalid: Boolean(error) }}
        >
          {children}
        </FieldContext.Provider>
        {helper && (
          <p id={helperId} className="ts-field-helper">
            {helper}
          </p>
        )}
        {error && (
          <p id={errorId} className="ts-field-error">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Field.displayName = 'Field';
