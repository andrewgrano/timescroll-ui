'use client';

import {
  cloneElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type FocusEventHandler,
  type PointerEvent,
  type PointerEventHandler,
  type ReactElement,
} from 'react';
import { getTooltipPosition, type TooltipSide } from './position';

/** Long enough that moving the mouse across a row of buttons doesn't flash every tooltip. */
const showDelay = 400;
/** Time to move the mouse from the button to the tooltip. */
const hideDelay = 100;

type TriggerProps = {
  'aria-label'?: string;
  onPointerEnter?: PointerEventHandler<HTMLElement>;
  onPointerLeave?: PointerEventHandler<HTMLElement>;
  onPointerDown?: PointerEventHandler<HTMLElement>;
  onFocus?: FocusEventHandler<HTMLElement>;
  onBlur?: FocusEventHandler<HTMLElement>;
};

export type TooltipProps = {
  /** One icon-only Button. The tooltip shows its `aria-label`. */
  children: ReactElement<TriggerProps>;
  /** Where the tooltip goes. It switches to the other side when there is no room. */
  side?: TooltipSide;
};

/**
 * Shows the name of an icon-only button on hover and keyboard focus. Escape hides it. It
 * doesn't show on touch.
 */
export const Tooltip = ({ children, side = 'bottom' }: TooltipProps) => {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const label = children.props['aria-label'];

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !label) {
      console.warn(
        'Tooltip shows the aria-label of its button, so the button needs one.',
      );
    }
  }, [label]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (next: HTMLElement | null, delay = 0) => {
    clearTimeout(timer.current);
    if (delay) timer.current = setTimeout(() => setTrigger(next), delay);
    else setTrigger(next);
  };

  const { props } = children;
  return (
    <>
      {/* The rule can't tell that cloneElement gets event handlers, which may use the timer. */}
      {/* eslint-disable-next-line react-hooks/refs */}
      {cloneElement(children, {
        onPointerEnter: (event: PointerEvent<HTMLElement>) => {
          props.onPointerEnter?.(event);
          if (event.pointerType === 'touch') return;
          // Coming back from the tooltip, it is already open.
          change(event.currentTarget, trigger ? 0 : showDelay);
        },
        onPointerLeave: (event: PointerEvent<HTMLElement>) => {
          props.onPointerLeave?.(event);
          const isFocused = event.currentTarget.matches(':focus-visible');
          change(isFocused ? trigger : null, hideDelay);
        },
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          props.onPointerDown?.(event);
          change(null);
        },
        onFocus: (event: FocusEvent<HTMLElement>) => {
          props.onFocus?.(event);
          if (event.currentTarget.matches(':focus-visible')) change(event.currentTarget);
        },
        onBlur: (event: FocusEvent<HTMLElement>) => {
          props.onBlur?.(event);
          change(null);
        },
      })}
      {trigger && label && (
        <Bubble
          trigger={trigger}
          label={label}
          side={side}
          onHide={() => change(null)}
          onPointerEnter={() => change(trigger)}
          onPointerLeave={() => change(null, hideDelay)}
        />
      )}
    </>
  );
};

type BubbleProps = {
  trigger: HTMLElement;
  label: string;
  side: TooltipSide;
  onHide: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
};

const Bubble = ({ trigger, label, side, onHide, ...handlers }: BubbleProps) => {
  const ref = useRef<HTMLSpanElement>(null);

  // A popover sits above everything, including dialogs, and nothing can cut it off.
  useLayoutEffect(() => {
    ref.current?.showPopover();
  }, []);

  useLayoutEffect(() => {
    const bubble = ref.current;
    if (!bubble) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const { top, left } = getTooltipPosition(
      trigger.getBoundingClientRect(),
      bubble.getBoundingClientRect(),
      { width: clientWidth, height: clientHeight },
      side,
    );
    bubble.style.top = `${top}px`;
    bubble.style.left = `${left}px`;
  }, [trigger, label, side]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onHide();
    };
    document.addEventListener('keydown', onKeyDown);
    // The button may have moved away from the tooltip.
    window.addEventListener('scroll', onHide, true);
    window.addEventListener('resize', onHide);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onHide, true);
      window.removeEventListener('resize', onHide);
    };
  }, [onHide]);

  return (
    // Screen readers already read the same text as the button's name.
    <span ref={ref} popover="manual" className="ts-tooltip" aria-hidden {...handlers}>
      {label}
    </span>
  );
};
