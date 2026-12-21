'use client';

import {
  forwardRef,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
} from 'react';
import { CaretRightIcon } from '../icons';
import { formatShortDate, sortEvents, type TimelineEvent } from '../timeline/dates';

export type EventListProps = Omit<ComponentPropsWithoutRef<'ol'>, 'children'> & {
  /** The same events a Timeline takes, in any order. They are listed by date. */
  events: readonly TimelineEvent[];
  /** The `id` of the selected event, such as the one open in a dialog. */
  selectedId?: string | null;
  /**
   * Called with the `id` of an event when someone presses it. Pressing the selected event
   * calls it again, so the app can open the event a second time.
   */
  onSelectedIdChange: (id: string) => void;
};

/**
 * A timeline's events as a plain list, for scanning and editing. A Timeline spaces the same
 * events by date. The arrow keys move between events, and Home and End go to the first and
 * last.
 */
export const EventList = forwardRef<HTMLOListElement, EventListProps>(
  ({ events, selectedId, onSelectedIdChange, className, ...props }, ref) => {
    const sorted = useMemo(() => sortEvents(events), [events]);
    const buttons = useRef<(HTMLButtonElement | null)[]>([]);

    // Only one event can be reached with Tab: the last one focused, or the selected one.
    const [tabStop, setTabStop] = useState<string | null | undefined>(selectedId);
    const tabStopId = [tabStop, selectedId, sorted[0]?.id].find((id) =>
      sorted.some((event) => event.id === id),
    );

    const handleKeyDown = (keyEvent: KeyboardEvent, index: number) => {
      if (keyEvent.altKey || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.shiftKey) {
        return;
      }
      const last = sorted.length - 1;
      const target = {
        ArrowUp: Math.max(0, index - 1),
        ArrowDown: Math.min(last, index + 1),
        Home: 0,
        End: last,
      }[keyEvent.key];
      if (target === undefined) return;
      keyEvent.preventDefault();
      buttons.current[target]?.focus();
    };

    return (
      // Safari doesn't treat a list without bullets as a list unless it has the role.
      <ol
        ref={ref}
        role="list"
        {...props}
        className={['ts-event-list', className].filter(Boolean).join(' ')}
      >
        {sorted.map((event, index) => {
          const isSelected = event.id === selectedId;
          return (
            <li key={event.id} className="ts-event-list-item">
              <button
                ref={(button) => {
                  buttons.current[index] = button;
                }}
                type="button"
                className="ts-event-list-button"
                aria-current={isSelected || undefined}
                tabIndex={event.id === tabStopId ? 0 : -1}
                onClick={() => onSelectedIdChange(event.id)}
                onFocus={() => setTabStop(event.id)}
                onKeyDown={(keyEvent) => handleKeyDown(keyEvent, index)}
              >
                <span className="ts-event-list-date">
                  {event.dateLabel ?? formatShortDate(event.date)}
                </span>
                <span className="ts-event-list-title">{event.title}</span>
                <CaretRightIcon className="ts-event-list-icon" />
              </button>
            </li>
          );
        })}
      </ol>
    );
  },
);
EventList.displayName = 'EventList';
