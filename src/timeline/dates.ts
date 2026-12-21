/** A date that can be as rough as a year. Leave out the parts you don't know. */
export type TimelineDate = {
  /** Negative for BC, so -44 is 44 BC. There is no year 0. */
  year: number;
  /** 1 to 12. */
  month?: number;
  /** 1 to 31. Needs a month. */
  day?: number;
};

/** What a timeline needs to know about an event. Add any other fields your app uses. */
export type TimelineEvent = {
  /** Unique within the timeline. */
  id: string;
  title: string;
  date: TimelineDate;
  /** Shown instead of the date, such as "c. 1200". */
  dateLabel?: string;
};

const MONTHS = [
  { name: 'January', days: 31 },
  // February always has 29 days here. Old calendars had leap years that ours doesn't, so
  // February 29, 1700 was a real date in some countries.
  { name: 'February', days: 29 },
  { name: 'March', days: 31 },
  { name: 'April', days: 30 },
  { name: 'May', days: 31 },
  { name: 'June', days: 30 },
  { name: 'July', days: 31 },
  { name: 'August', days: 31 },
  { name: 'September', days: 30 },
  { name: 'October', days: 31 },
  { name: 'November', days: 30 },
  { name: 'December', days: 31 },
];
const DAYS_IN_YEAR = 366;

/** Throws when a date can't exist, so a mistake in the data doesn't end up in the wrong place. */
const checkDate = ({ year, month, day }: TimelineDate) => {
  if (!Number.isInteger(year))
    throw new RangeError(`Year ${year} is not a whole number.`);
  if (year === 0) throw new RangeError('There is no year 0. Use -1 for 1 BC.');
  if (month === undefined) {
    if (day !== undefined) throw new RangeError(`Day ${day} needs a month.`);
    return;
  }
  const days = MONTHS[month - 1]?.days;
  if (!days) throw new RangeError(`Month ${month} is not between 1 and 12.`);
  if (day !== undefined && !(Number.isInteger(day) && day >= 1 && day <= days)) {
    throw new RangeError(`Day ${day} is not between 1 and ${days}.`);
  }
};

/**
 * Turns a year into a number without a gap where year 0 would be: 1 BC is 0 and 2 BC is -1.
 */
export const yearToNumber = (year: number) => (year < 0 ? year + 1 : year);

/** The first three letters of a month's name, such as "Apr". */
export const shortMonthName = (month: number) =>
  MONTHS[month - 1]?.name.slice(0, 3) ?? '';

/** How many days a month can have. February has 29, because old calendars differ. */
export const daysInMonth = (month: number) => MONTHS[month - 1]?.days ?? 0;

const getDaysBefore = (month: number) =>
  MONTHS.slice(0, month - 1).reduce((sum, { days }) => sum + days, 0);

/**
 * Turns a date into a number of years, with the month and day as a fraction. A rough date is
 * the start of its period, so 1865 is the same as January 1, 1865.
 */
export const dateToNumber = (date: TimelineDate) => {
  checkDate(date);
  const { year, month = 1, day = 1 } = date;
  return yearToNumber(year) + (getDaysBefore(month) + day - 1) / DAYS_IN_YEAR;
};

/**
 * Where a date's period is over, as a number of years. For 1865 that is the start of 1866, and
 * for April 1865 it is the start of May.
 */
export const endToNumber = (date: TimelineDate) => {
  checkDate(date);
  const { year, month, day } = date;
  const days =
    month === undefined
      ? DAYS_IN_YEAR
      : getDaysBefore(month) + (day ?? daysInMonth(month));
  return yearToNumber(year) + days / DAYS_IN_YEAR;
};

const formatYear = (year: number) => {
  const size = Math.abs(year);
  const digits = size >= 10000 ? size.toLocaleString('en-US') : String(size);
  if (year < 0) return `${digits} BC`;
  // "79" on its own could be read as 1979.
  return year < 1000 ? `AD ${digits}` : digits;
};

/** Writes a date with only the parts it has: "April 3, 1865", "April 1865" or "44 BC". */
export const formatDate = (date: TimelineDate) => {
  checkDate(date);
  const year = formatYear(date.year);
  const month = date.month && MONTHS[date.month - 1]?.name;
  if (!month) return year;
  return date.day ? `${month} ${date.day}, ${year}` : `${month} ${year}`;
};

/**
 * Like `formatDate`, with short month names: "Apr 3, 1865", "Apr 1865" or "44 BC". Without the
 * year, a date with a month is "Apr 3" or "Apr".
 */
export const formatShortDate = (date: TimelineDate, { withYear = true } = {}) => {
  checkDate(date);
  const year = formatYear(date.year);
  if (!date.month) return year;
  const monthDay = [shortMonthName(date.month), date.day].filter(Boolean).join(' ');
  if (!withYear) return monthDay;
  return date.day ? `${monthDay}, ${year}` : `${monthDay} ${year}`;
};

/**
 * Returns the events from earliest to latest, as a new array. Events with the same date keep
 * their order.
 */
export const sortEvents = <Event extends TimelineEvent>(events: readonly Event[]) =>
  events
    .map((event) => ({ event, position: dateToNumber(event.date) }))
    .sort((a, b) => a.position - b.position)
    .map(({ event }) => event);

/** The events a timeline shows, in order. Those before `start` or after `end` are left out. */
export const getVisibleEvents = <Event extends TimelineEvent>(
  events: readonly Event[],
  { start, end }: { start?: TimelineDate; end?: TimelineDate } = {},
) => {
  const first = start ? dateToNumber(start) : -Infinity;
  const last = end ? endToNumber(end) : Infinity;
  return sortEvents(events).filter(({ date }) => {
    const moment = dateToNumber(date);
    return moment >= first && moment < last;
  });
};
