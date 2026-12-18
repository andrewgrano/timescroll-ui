import {
  dateToNumber,
  getVisibleEvents,
  type TimelineDate,
  type TimelineEvent,
} from './dates';
import { LABEL_PITCH } from './labels';
import { LARGEST_PITCH } from './layout';
import { getRange, LENGTH_PER_YEAR_FOR_MONTHS } from './scale';

/** A suggested zoom never goes past this, even when some events are very close. */
const MAX_SUGGESTED_ZOOM = 10;

/** How many of the events should have room for their label. */
const SHARE_WITH_ROOM = 0.75;

type ZoomOptions = {
  /** The height of the timeline in pixels. */
  availableSpace: number;
  /** Pass these if you pass them to the timeline. */
  start?: TimelineDate;
  end?: TimelineDate;
};

/**
 * A zoom that gives most events room for their label without moving it. Use it as the zoom when
 * the timeline first loads. It is at least 1, which fits the whole timeline in the space.
 */
export const getSuggestedZoom = (
  events: readonly TimelineEvent[],
  { availableSpace, start, end }: ZoomOptions,
) => {
  const visible = getVisibleEvents(events, { start, end });
  const range = getRange(
    visible.map(({ date }) => date),
    { start, end },
  );
  if (!range || availableSpace <= 0) return 1;

  const moments = visible.map(({ date }) => dateToNumber(date));
  const zooms = moments
    .map((moment, index) => {
      const before = moment - (moments[index - 1] ?? -Infinity);
      const after = (moments[index + 1] ?? Infinity) - moment;
      const pixelsPerYear = LABEL_PITCH / Math.min(before, after);
      const length = pixelsPerYear * (range.end - range.start);
      // The opposite of getLength.
      return (length + LABEL_PITCH) / availableSpace;
    })
    // Events on nearly the same date stay crowded at any zoom, so they don't count.
    .filter((zoom) => zoom <= MAX_SUGGESTED_ZOOM)
    .sort((a, b) => a - b);

  const zoom = zooms[Math.ceil(zooms.length * SHARE_WITH_ROOM) - 1] ?? 1;
  const maxZoom = getMaxZoom(events, { availableSpace, start, end });
  return Math.min(maxZoom, Math.max(1, Math.ceil(zoom * 10) / 10));
};

/**
 * The most a timeline can zoom in, which is when every month has a label. Use it to stop a zoom
 * button. The timeline never zooms in further, even if asked to.
 */
export const getMaxZoom = (
  events: readonly TimelineEvent[],
  { availableSpace, start, end }: ZoomOptions,
) => {
  const range = getRange(
    getVisibleEvents(events, { start, end }).map(({ date }) => date),
    { start, end },
  );
  if (!range || availableSpace <= 0) return 1;
  const length = LENGTH_PER_YEAR_FOR_MONTHS * (range.end - range.start);
  // The opposite of getLength, using the larger pitch so narrow timelines get there too.
  return Math.max(1, (length + LARGEST_PITCH) / availableSpace);
};
