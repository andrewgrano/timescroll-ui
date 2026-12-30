'use client';

import {
  forwardRef,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from 'react';
import {
  formatDate,
  formatShortDate,
  getVisibleEvents,
  type TimelineDate,
  type TimelineEvent,
} from './dates';
import { useBrowserLayoutEffect, useSize, useSmoothZoom } from './hooks';
import { getLayout, type Placement, type TimelineLayout } from './layout';
import { getYearAt } from './scale';
import { getMaxZoom } from './zoom';

/** Zoom 1 already fits the whole timeline, so zooming out further only leaves empty space. */
const MIN_ZOOM = 1;

export type TimelineActions = {
  /** Moves the keyboard focus to an event, such as when its card closes. */
  focusEvent: (id: string) => void;
};

export type TimelineProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  /**
   * In any order. Each one needs an `id`, `title` and `date`:
   * `{ id: 'richmond', title: 'The Fall of Richmond', date: { year: 1865, month: 4, day: 3 } }`
   */
  events: readonly TimelineEvent[];
  /**
   * The `id` of the selected event. When it changes to an event that is out of view, the timeline
   * scrolls to it.
   */
  selectedId?: string | null;
  /** Called with the `id` of an event when someone selects it. */
  onSelectedIdChange: (id: string) => void;
  /** `scaled` places events by date. `stacked` spaces them evenly. */
  layout?: 'scaled' | 'stacked';
  /**
   * At 1 the whole timeline fits its height. At 2 it is twice as long, and scrolls. Months get
   * labels once there is room. It goes from 1 to `getMaxZoom`, where every month has a label.
   */
  zoom?: number;
  /**
   * Where the timeline starts, such as `{ year: 1800 }`, `{ year: 1865, month: 4, day: 3 }` or
   * `{ year: -44 }` for 44 BC. Earlier events are hidden. Fits the events if left out.
   */
  start?: TimelineDate;
  /**
   * Where the timeline ends, written like `start`. `{ year: 1865 }` includes all of 1865. Later
   * events are hidden. Fits the events if left out.
   */
  end?: TimelineDate;
  /**
   * Draws a line from the selected event to the right edge, to meet a card beside it. Hidden when
   * the timeline is narrower than 480px.
   */
  showConnector?: boolean;
  /** Gives the app `focusEvent`. */
  actionsRef?: Ref<TimelineActions>;
};

const getDateText = ({ date, dateLabel }: TimelineEvent) => dateLabel ?? formatDate(date);

/**
 * The labels have room for the year. Once the ruler shows months, they add the month and day,
 * since many events can share a year. When narrow, that leaves out the year to keep room for
 * the title.
 */
const getShortDate = (
  { date, dateLabel }: TimelineEvent,
  { showMonths, isNarrow }: { showMonths: boolean; isNarrow: boolean },
) => {
  if (dateLabel) return dateLabel;
  if (!showMonths) return formatDate({ year: date.year });
  return formatShortDate(date, { withYear: !isNarrow });
};

const longest = (texts: string[]) => Math.max(0, ...texts.map((text) => text.length));

/** Fills the height of its parent. */
export const Timeline = forwardRef<HTMLDivElement, TimelineProps>(
  (
    {
      events,
      selectedId = null,
      onSelectedIdChange,
      layout = 'scaled',
      zoom = 1,
      start,
      end,
      showConnector = false,
      actionsRef,
      className,
      ...props
    },
    ref,
  ) => {
    const rootRef = useRef<HTMLDivElement>(null);
    const hintId = useId();
    const statusRef = useRef<HTMLDivElement>(null);
    useImperativeHandle(ref, () => rootRef.current as HTMLDivElement, []);

    const { width, height, isMeasured } = useSize(rootRef);
    const visible = useMemo(
      () => getVisibleEvents(events, { start, end }),
      [events, start, end],
    );
    // Before the height is known, the limit can't be either.
    const maxZoom = useMemo(
      () =>
        height > 0
          ? getMaxZoom(visible, { availableSpace: height, start, end })
          : Infinity,
      [visible, height, start, end],
    );
    const targetZoom = Math.min(maxZoom, Math.max(MIN_ZOOM, zoom));
    const currentZoom = useSmoothZoom(targetZoom, rootRef);
    const { isNarrow, size, padding, leader, ticks, range, placements } = useMemo(
      () =>
        getLayout(visible, {
          layout,
          zoom: currentZoom,
          availableSpace: height,
          breadth: width,
          start,
          end,
        }),
      [visible, layout, currentZoom, height, width, start, end],
    );

    useKeepPlace(rootRef, visible, placements, selectedId, isMeasured);

    const roomRef = useRef<HTMLDivElement>(null);
    const covered = useCovered(rootRef, roomRef, { selectedId, width, height });

    // Runs after the ones above, so the scroll position already fits the new layout.
    const lastSelectedId = useRef<string | null>(null);
    const hasMounted = useRef(false);
    useBrowserLayoutEffect(() => {
      // Where things go isn't final until the size is known.
      if (!isMeasured) return;
      const root = rootRef.current;
      const isFirst = !hasMounted.current;
      hasMounted.current = true;
      if (!root || selectedId === lastSelectedId.current) return;
      const index = visible.findIndex(({ id }) => id === selectedId);
      const event = visible[index];
      const label = placements[index]?.label;
      // The event might be loaded later than the selection.
      if (selectedId !== null && (!event || label === undefined)) return;
      lastSelectedId.current = selectedId;
      if (!event || label === undefined) {
        if (statusRef.current) statusRef.current.textContent = '';
        return;
      }

      const { start: coveredStart, end: coveredEnd } = covered.current;
      const view = Math.max(0, root.clientHeight - coveredStart - coveredEnd);
      const viewStart = root.scrollTop + coveredStart;
      const top = Math.max(0, label - coveredStart - view / 2);
      const isInView =
        label - padding * 2 >= viewStart && label + padding * 2 <= viewStart + view;
      if (!isInView && top !== root.scrollTop) {
        const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isZooming = currentZoom !== targetZoom;
        root.scrollTo({
          top,
          behavior: isFirst || isCalm || isZooming ? 'instant' : 'smooth',
        });
      }

      // Someone who selects an event here already heard its name.
      const hasFocus = getButtons(root)[index] === document.activeElement;
      if (statusRef.current && !isFirst) {
        statusRef.current.textContent = hasFocus
          ? ''
          : `${event.title}, ${getDateText(event)}`;
      }
    }, [
      selectedId,
      visible,
      placements,
      padding,
      currentZoom,
      targetZoom,
      isMeasured,
      covered,
    ]);

    // Last, so the scroll position is final. The extra pixel allows for rounding.
    const markerRef = useRef<HTMLDivElement>(null);
    const hasMarker = isMeasured && range !== null && size > height + 1;
    useYearMarker(rootRef, markerRef, { range, size, padding, hasMarker });

    const focusEvent = (index: number) => getButtons(rootRef.current)[index]?.focus();
    useImperativeHandle(
      actionsRef,
      () => ({
        focusEvent: (id) => {
          const index = visible.findIndex((event) => event.id === id);
          getButtons(rootRef.current)[index]?.focus();
        },
      }),
      [visible],
    );

    // Only one event can be reached with Tab: the last one focused or selected.
    const [tabStop, setTabStop] = useState(selectedId);
    const [previousSelectedId, setPreviousSelectedId] = useState(selectedId);
    if (selectedId !== previousSelectedId) {
      setPreviousSelectedId(selectedId);
      setTabStop(selectedId);
    }
    const tabStopId = [tabStop, selectedId, visible[0]?.id].find((id) =>
      visible.some((event) => event.id === id),
    );

    const handleKeyDown = (keyEvent: KeyboardEvent, index: number) => {
      if (keyEvent.altKey || keyEvent.ctrlKey || keyEvent.metaKey || keyEvent.shiftKey) {
        return;
      }
      const last = visible.length - 1;
      const target = {
        ArrowUp: Math.max(0, index - 1),
        ArrowDown: Math.min(last, index + 1),
        Home: 0,
        End: last,
      }[keyEvent.key];
      if (target === undefined) return;
      keyEvent.preventDefault();
      focusEvent(target);
    };

    const hasConnector = showConnector && !isNarrow;
    const first = placements[0];
    const last = placements.at(-1);
    const labeled = ticks.filter(({ label }) => label);
    const showMonths = labeled.some(({ isMonth }) => isMonth);

    return (
      <div
        ref={rootRef}
        role="group"
        aria-label="Timeline"
        {...props}
        className={['ts-timeline', className].filter(Boolean).join(' ')}
        data-layout={layout}
        data-narrow={isNarrow || undefined}
        data-connector={hasConnector || undefined}
      >
        <div className="ts-timeline-content" style={{ height: size }}>
          {layout === 'scaled' && (
            <div
              className="ts-timeline-years"
              aria-hidden="true"
              data-months={showMonths || undefined}
              style={{ width: `${longest(labeled.map(({ label = '' }) => label))}ch` }}
            >
              {labeled.map(({ label, position, isMonth }) => (
                <span
                  key={position}
                  className="ts-timeline-year"
                  data-month={isMonth || undefined}
                  style={{ top: position }}
                >
                  {label}
                </span>
              ))}
            </div>
          )}
          <div className="ts-timeline-track">
            {layout === 'scaled' && (
              <svg className="ts-timeline-ruler" aria-hidden="true">
                <path
                  className="ts-timeline-ticks"
                  d={ticks
                    .filter(({ label }) => !label)
                    .map(({ position }) => `M9 ${position}H63`)
                    .join('')}
                />
                <path
                  className="ts-timeline-ticks"
                  data-labeled=""
                  d={labeled.map(({ position }) => `M2 ${position}H70`).join('')}
                />
              </svg>
            )}
            <div
              className="ts-timeline-line"
              style={
                layout === 'stacked' && first && last
                  ? { top: first.dot, height: last.dot - first.dot }
                  : undefined
              }
            />
            {visible.length > 0 && (
              // Safari doesn't treat a list without bullets as a list unless it has the role.
              <ol
                className="ts-timeline-events"
                role="list"
                style={
                  {
                    '--ts-timeline-leader': `${leader}px`,
                    '--ts-timeline-date': `${longest(visible.map((event) => getShortDate(event, { showMonths, isNarrow })))}ch`,
                  } as CSSProperties
                }
              >
                {visible.map((event, index) => {
                  const placement = placements[index];
                  if (!placement) return null;
                  const isSelected = event.id === selectedId;
                  return (
                    <li
                      key={event.id}
                      className="ts-timeline-event"
                      data-selected={isSelected || undefined}
                      style={{ top: placement.label }}
                    >
                      <svg className="ts-timeline-leader" aria-hidden="true">
                        <path d={getLeaderPath(placement, leader)} />
                      </svg>
                      <button
                        type="button"
                        className="ts-timeline-button"
                        aria-current={isSelected || undefined}
                        aria-describedby={hintId}
                        tabIndex={event.id === tabStopId ? 0 : -1}
                        onClick={() => !isSelected && onSelectedIdChange(event.id)}
                        onFocus={() => setTabStop(event.id)}
                        onKeyDown={(keyEvent) => handleKeyDown(keyEvent, index)}
                      >
                        <svg
                          className="ts-timeline-dot"
                          viewBox="-9 -9 18 18"
                          aria-hidden="true"
                          style={{ marginTop: placement.dot - placement.label }}
                        >
                          <g className="ts-timeline-dot-idle">
                            <circle r="6.5" />
                            <circle r="4" />
                            <circle r="1.5" />
                          </g>
                          <g className="ts-timeline-dot-selected">
                            <circle r="8.25" />
                            <circle r="3" />
                          </g>
                        </svg>
                        <span className="ts-timeline-date" aria-hidden="true">
                          {getShortDate(event, { showMonths, isNarrow })}
                        </span>
                        <span className="ts-timeline-label">{event.title}</span>
                        <span className="ts-timeline-spoken">, {getDateText(event)}</span>
                      </button>
                      {isSelected && hasConnector && (
                        <span className="ts-timeline-connector" />
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
            {hasMarker && (
              <div ref={markerRef} className="ts-timeline-marker" aria-hidden="true" />
            )}
          </div>
        </div>
        {/* Room to scroll the last events out from under what covers them. */}
        <div ref={roomRef} />
        <div ref={statusRef} className="ts-timeline-status" role="status" />
        {/* Hidden, but screen readers still read it as each event's description. */}
        <span id={hintId} hidden>
          Use the up and down arrows to move between events, and Enter to select one.
        </span>
      </div>
    );
  },
);
Timeline.displayName = 'Timeline';

const getButtons = (root: HTMLElement | null) => [
  ...(root?.querySelectorAll<HTMLButtonElement>('.ts-timeline-button') ?? []),
];

/** Drawn from the height of the label, so 0 is level with it. */
const getLeaderPath = ({ dot, label, turn }: Placement, leader: number) =>
  turn === null ? `M0 ${dot - label}H${leader}` : `M0 ${dot - label}H${turn}V0H${leader}`;

/** A scroll-padding in pixels. A percentage or min() has to be measured to know. */
const readScrollPadding = (root: HTMLElement, side: 'Top' | 'Bottom') => {
  const value = getComputedStyle(root)[`scrollPadding${side}`];
  if (!value || value === 'auto') return 0;
  if (/^[\d.]+px$/.test(value)) return parseFloat(value);
  const probe = document.createElement('div');
  probe.style.cssText = `position: absolute; visibility: hidden; height: ${value}`;
  root.append(probe);
  const { offsetHeight } = probe;
  probe.remove();
  return offsetHeight;
};

/**
 * How much of the timeline is covered, such as by a card over the bottom. The app says so with
 * `scroll-padding`. The same amount of room goes after the timeline, so the last events can
 * scroll out from under it. It reads the CSS again when the selection or the size changes.
 */
const useCovered = (
  rootRef: { readonly current: HTMLElement | null },
  roomRef: { readonly current: HTMLElement | null },
  {
    selectedId,
    width,
    height,
  }: { selectedId: string | null; width: number; height: number },
) => {
  const covered = useRef({ start: 0, end: 0 });
  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !roomRef.current) return;
    covered.current = {
      start: readScrollPadding(root, 'Top'),
      end: readScrollPadding(root, 'Bottom'),
    };
    roomRef.current.style.height = `${covered.current.end}px`;
  }, [rootRef, roomRef, selectedId, width, height]);
  return covered;
};

/**
 * Writes the year in the marker that floats over the ruler. It skips React, because scrolling
 * would otherwise render the whole timeline again for every year.
 */
const useYearMarker = (
  rootRef: { readonly current: HTMLElement | null },
  markerRef: { readonly current: HTMLElement | null },
  {
    range,
    size,
    padding,
    hasMarker,
  }: Pick<TimelineLayout, 'range' | 'size' | 'padding'> & { hasMarker: boolean },
) => {
  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    const marker = markerRef.current;
    const track = marker?.parentElement;
    if (!root || !marker || !track || !range) return;
    const update = () => {
      const { top, height } = marker.getBoundingClientRect();
      const position = top + height / 2 - track.getBoundingClientRect().top;
      const year = getYearAt(position - padding, range, size - padding * 2);
      const text = formatDate({ year });
      if (marker.textContent !== text) marker.textContent = text;
      // At the very top it would cover the first event.
      marker.toggleAttribute('data-visible', root.scrollTop > 0);
    };
    update();
    root.addEventListener('scroll', update, { passive: true });
    return () => root.removeEventListener('scroll', update);
  }, [rootRef, markerRef, range, size, padding, hasMarker]);
};

/**
 * Keeps the same events on screen when the timeline changes length, such as after zooming or
 * resizing. The selected event stays exactly where it is if it can be seen. If not, the event
 * closest to the middle does.
 */
const useKeepPlace = (
  rootRef: { readonly current: HTMLElement | null },
  events: readonly TimelineEvent[],
  placements: readonly Placement[],
  selectedId: string | null,
  isMeasured: boolean,
) => {
  // Remembered from before the change, because the browser moves the scroll position when the
  // content gets shorter.
  const scrollTop = useRef(0);
  const before = useRef<Map<string, number>>(new Map());

  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const remember = () => {
      scrollTop.current = root.scrollTop;
    };
    root.addEventListener('scroll', remember, { passive: true });
    return () => root.removeEventListener('scroll', remember);
  }, [rootRef]);

  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !isMeasured) return;
    const now = new Map(
      events.map(({ id }, index) => [id, placements[index]?.label ?? 0]),
    );
    const top = scrollTop.current;
    const middle = top + root.clientHeight / 2;
    const distance = (id: string) => Math.abs((before.current.get(id) ?? 0) - middle);
    const shared = [...now.keys()].filter((id) => before.current.has(id));
    const selectedIsInView =
      selectedId !== null &&
      shared.includes(selectedId) &&
      distance(selectedId) <= root.clientHeight / 2;
    const anchor = selectedIsInView
      ? selectedId
      : shared.reduce<string | undefined>(
          (best, id) => (best === undefined || distance(id) < distance(best) ? id : best),
          undefined,
        );
    if (anchor !== undefined) {
      const moved = (now.get(anchor) ?? 0) - (before.current.get(anchor) ?? 0);
      // Setting the scroll position stops a smooth scroll, so only do it when needed.
      if (moved !== 0) {
        root.scrollTop = top + moved;
        scrollTop.current = root.scrollTop;
      }
    }
    before.current = now;
    // Only a new layout moves things. Selecting an event doesn't.
  }, [events, placements, isMeasured]);
};
