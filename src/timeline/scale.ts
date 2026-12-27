import {
  dateToNumber,
  endToNumber,
  formatDate,
  shortMonthName,
  yearToNumber,
  type TimelineDate,
} from './dates';

/** The first and last moment on a timeline, as numbers from `dateToNumber`. */
export type TimelineRange = { start: number; end: number };

export type Tick = {
  /** Pixels from the start of the timeline. */
  position: number;
  /** Only the longer ticks have one. */
  label?: string;
  /** The label is a month, such as "Apr". Years label the Januaries. */
  isMonth?: boolean;
};

/** The space between ticks with a label is at least this many pixels. */
const MIN_LABEL_SPACE = 80;

/** Months between labels when years are too far apart: 1, 2, 3 or 6. */
const MONTH_STEPS = [1, 2, 3, 6];

/** The length a year needs for every month to have a label. Zooming in further shows nothing new. */
export const LENGTH_PER_YEAR_FOR_MONTHS = 12 * MIN_LABEL_SPACE;

/** Rounds up to a step that is easy to count in: 1, 2, 5, 10, 20, 50 and so on. */
const roundStep = (years: number) => {
  if (years <= 1) return 1;
  const power = 10 ** Math.floor(Math.log10(years));
  const step = [1, 2, 5, 10].find((size) => size * power >= years) ?? 10;
  return step * power;
};

/**
 * Where a multiple of the step falls. People count back from 1 BC and forward from AD 1, so
 * steps of 100 are 200 BC, 100 BC, AD 1, AD 100. AD 1 stands in for the missing year 0.
 */
const stepToYear = (index: number, step: number) => index * step || 1;
const stepToNumber = (index: number, step: number) =>
  yearToNumber(stepToYear(index, step));

/** The last step at or before a moment. */
const stepBefore = (moment: number, step: number) => {
  const index = Math.floor(moment / step);
  return stepToNumber(index, step) > moment ? index - 1 : index;
};

/** The first step at or after a moment. */
const stepAfter = (moment: number, step: number) => {
  const index = stepBefore(moment, step);
  return stepToNumber(index, step) === moment ? index : index + 1;
};

/**
 * The range that fits every date, rounded out to even years. `start` and `end` replace either
 * side, and `end` includes its whole year, month or day. Returns null when there is nothing to show.
 */
export const getRange = (
  dates: readonly TimelineDate[],
  { start, end }: { start?: TimelineDate; end?: TimelineDate } = {},
): TimelineRange | null => {
  const moments = [...dates, ...(start ? [start] : []), ...(end ? [end] : [])]
    .map(dateToNumber)
    .sort((a, b) => a - b);
  const first = moments[0];
  const last = moments.at(-1);
  if (first === undefined || last === undefined) return null;

  const step = roundStep((last - first) / 20);
  const startIndex = stepBefore(first, step);
  const endIndex = stepAfter(last, step);
  // A single date needs some room around it.
  const isPoint = startIndex === endIndex;
  const range = {
    start: start
      ? dateToNumber(start)
      : stepToNumber(startIndex - (isPoint ? 1 : 0), step),
    end: end ? endToNumber(end) : stepToNumber(endIndex + (isPoint ? 1 : 0), step),
  };
  if (range.end <= range.start) {
    throw new RangeError('The end of a timeline has to be after its start.');
  }
  return range;
};

/** Pixels from the start of the timeline, which is `length` pixels long. */
export const getPosition = (
  moment: number,
  { start, end }: TimelineRange,
  length: number,
) => ((moment - start) / (end - start)) * length;

/** The opposite of `getPosition`: the year at a position. Past either end it is the last one there. */
export const getYearAt = (
  position: number,
  { start, end }: TimelineRange,
  length: number,
) => {
  const moment = start + (position / length) * (end - start);
  const number = Math.floor(Math.min(end, Math.max(start, moment)));
  // 1 BC is 0, because there is no year 0.
  return number > 0 ? number : number - 1;
};

const multiplesInRange = ({ start, end }: TimelineRange, step: number) => {
  const years = new Set<number>();
  for (let index = stepAfter(start, step); index <= stepBefore(end, step); index += 1) {
    years.add(stepToYear(index, step));
  }
  return [...years];
};

/** Every month in the range, with a label every `step` months and the year on January. */
const getMonthTicks = (range: TimelineRange, length: number, step: number) => {
  const ticks: Tick[] = [];
  for (let number = Math.floor(range.start); number <= range.end; number += 1) {
    const year = number > 0 ? number : number - 1;
    for (let month = 1; month <= 12; month += 1) {
      const moment = dateToNumber({ year, month });
      if (moment < range.start || moment > range.end) continue;
      const tick = { position: getPosition(moment, range, length) };
      if ((month - 1) % step !== 0) ticks.push(tick);
      else if (month === 1) ticks.push({ ...tick, label: formatDate({ year }) });
      else ticks.push({ ...tick, label: shortMonthName(month), isMonth: true });
    }
  }
  return ticks;
};

/** The ticks along a timeline. Zooming in changes the length, which changes the steps. */
export const getTicks = (range: TimelineRange, length: number): Tick[] => {
  if (length <= 0) return [];
  const yearsPerLabel = (MIN_LABEL_SPACE * (range.end - range.start)) / length;
  const monthStep = MONTH_STEPS.find((months) => months / 12 >= yearsPerLabel);
  if (monthStep) return getMonthTicks(range, length, monthStep);

  const step = roundStep(yearsPerLabel);
  const toTick = (moment: number) => ({ position: getPosition(moment, range, length) });

  const labeled = multiplesInRange(range, step);
  const ticks: Tick[] = labeled.map((year) => ({
    ...toTick(yearToNumber(year)),
    label: formatDate({ year }),
  }));

  if (step === 1) {
    // Between single years, the short ticks are months.
    for (let year = Math.floor(range.start); year <= range.end; year += 1) {
      for (let month = 2; month <= 12; month += 1) {
        const moment = dateToNumber({ year: year > 0 ? year : year - 1, month });
        if (moment >= range.start && moment <= range.end) ticks.push(toTick(moment));
      }
    }
  } else {
    const isLabeled = new Set(labeled);
    for (const year of multiplesInRange(range, Math.max(1, step / 10))) {
      if (!isLabeled.has(year)) ticks.push(toTick(yearToNumber(year)));
    }
  }
  return ticks.sort((a, b) => a.position - b.position);
};
