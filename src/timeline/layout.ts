import { dateToNumber, type TimelineDate, type TimelineEvent } from './dates';
import { getLength, getTurns, LABEL_PITCH, spreadLabels } from './labels';
import { getPosition, getRange, getTicks, type Tick, type TimelineRange } from './scale';

/** A timeline narrower than this uses shorter lines and taller labels. */
const NARROW = 480;

/** The sizes the math needs. The rest are in timeline.css. */
const SIZES = {
  regular: {
    pitch: LABEL_PITCH,
    stackedPitch: 64,
    leader: 72,
    turns: { from: 22, to: 62, step: 10 },
  },
  narrow: {
    pitch: 52,
    stackedPitch: 56,
    leader: 24,
    // Only the last 9 pixels are clear of the ruler.
    turns: { from: 17, to: 22, step: 2.5 },
  },
};

/** The most space a label can need, which decides how long a timeline has to be. */
export const LARGEST_PITCH = Math.max(SIZES.regular.pitch, SIZES.narrow.pitch);

export type Placement = {
  /** The center of the dot. */
  dot: number;
  /** The center of the label. */
  label: number;
  /** Where the line between them turns, or null when it is straight. */
  turn: number | null;
};

export type TimelineLayout = {
  isNarrow: boolean;
  /** The size of the whole timeline, which can be more than fits on screen. */
  size: number;
  /** The space left before the first moment and after the last. */
  padding: number;
  /** The length of the lines between dots and labels. */
  leader: number;
  ticks: Tick[];
  /** What the ruler covers. Null when there is no ruler. */
  range: TimelineRange | null;
  /** In the order of the events. */
  placements: Placement[];
};

type LayoutOptions = {
  layout: 'scaled' | 'stacked';
  zoom: number;
  /** The space along the timeline, in pixels. */
  availableSpace: number;
  /** The space across it. */
  breadth: number;
  start?: TimelineDate;
  end?: TimelineDate;
};

/**
 * Works out where everything on a timeline goes, as distances along it. Takes the events from
 * `getVisibleEvents`.
 */
export const getLayout = (
  events: readonly TimelineEvent[],
  { layout, zoom, availableSpace, breadth, start, end }: LayoutOptions,
): TimelineLayout => {
  const isNarrow = breadth < NARROW;
  const { leader, turns, ...pitches } = isNarrow ? SIZES.narrow : SIZES.regular;

  if (layout === 'stacked') {
    const pitch = pitches.stackedPitch;
    const placements = events.map((_, index) => {
      const position = (index + 0.5) * pitch;
      return { dot: position, label: position, turn: null };
    });
    const size = events.length * pitch;
    return {
      isNarrow,
      size,
      padding: pitch / 2,
      leader,
      ticks: [],
      range: null,
      placements,
    };
  }

  const { pitch } = pitches;
  const padding = pitch / 2;
  // The timeline grows when there are too many labels to fit.
  const length = Math.max(
    getLength(availableSpace, zoom, pitch),
    (events.length - 1) * pitch,
  );
  const size = length + pitch;
  const range = getRange(
    events.map(({ date }) => date),
    { start, end },
  );
  if (!range)
    return { isNarrow, size, padding, leader, ticks: [], range, placements: [] };

  const dots = events.map(
    ({ date }) => padding + getPosition(dateToNumber(date), range, length),
  );
  const labels = spreadLabels(dots, { pitch, start: padding, end: padding + length });
  const lineTurns = getTurns(dots, labels, turns);
  return {
    isNarrow,
    size,
    padding,
    leader,
    range,
    ticks: getTicks(range, length).map((tick) => ({
      ...tick,
      position: padding + tick.position,
    })),
    placements: dots.map((dot, index) => ({
      dot,
      label: labels[index] ?? dot,
      turn: lineTurns[index] ?? null,
    })),
  };
};
