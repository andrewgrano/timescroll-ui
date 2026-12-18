import { describe, expect, it } from 'vitest';
import {
  dateToNumber,
  formatDate,
  formatShortDate,
  sortEvents,
  type TimelineDate,
} from './dates';

describe('dateToNumber', () => {
  it('has no gap between 1 BC and AD 1', () => {
    const years = [-2, -1, 1, 2].map((year) => dateToNumber({ year }));
    expect(years).toEqual([-1, 0, 1, 2]);
  });

  it('puts a rough date at the start of its period', () => {
    expect(dateToNumber({ year: 1865 })).toBe(
      dateToNumber({ year: 1865, month: 1, day: 1 }),
    );
    expect(dateToNumber({ year: 1865, month: 4 })).toBe(
      dateToNumber({ year: 1865, month: 4, day: 1 }),
    );
  });

  it('runs forward through the year, in BC too', () => {
    const inOrder: TimelineDate[] = [
      { year: -44, month: 1, day: 1 },
      { year: -44, month: 3, day: 15 },
      { year: -44, month: 12, day: 31 },
      { year: -43 },
    ];
    const numbers = inOrder.map(dateToNumber);
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    expect(new Set(numbers).size).toBe(4);
  });

  it('accepts February 29 in any year, because old calendars had it', () => {
    const leapDay = dateToNumber({ year: 1700, month: 2, day: 29 });
    expect(leapDay).toBeLessThan(dateToNumber({ year: 1700, month: 3, day: 1 }));
  });

  it.each([
    [{ year: 0 }, 'There is no year 0. Use -1 for 1 BC.'],
    [{ year: 1865.5 }, 'Year 1865.5 is not a whole number.'],
    [{ year: NaN }, 'Year NaN is not a whole number.'],
    [{ year: 1865, month: 0 }, 'Month 0 is not between 1 and 12.'],
    [{ year: 1865, month: 13 }, 'Month 13 is not between 1 and 12.'],
    [{ year: 1865, month: 4, day: 31 }, 'Day 31 is not between 1 and 30.'],
    [{ year: 1865, day: 3 }, 'Day 3 needs a month.'],
  ])('explains what is wrong with %o', (date, message) => {
    expect(() => dateToNumber(date)).toThrow(new RangeError(message));
  });
});

describe('formatDate', () => {
  it.each([
    [{ year: 1865, month: 4, day: 3 }, 'April 3, 1865'],
    [{ year: 1865, month: 4 }, 'April 1865'],
    [{ year: 1865 }, '1865'],
    [{ year: -44, month: 3, day: 15 }, 'March 15, 44 BC'],
    [{ year: -44 }, '44 BC'],
    [{ year: 79, month: 8 }, 'August AD 79'],
    [{ year: 1066 }, '1066'],
    [{ year: -12000 }, '12,000 BC'],
  ])('writes %o as %s', (date, text) => {
    expect(formatDate(date)).toBe(text);
  });
});

describe('formatShortDate', () => {
  it.each([
    [{ year: 1776, month: 7, day: 4 }, 'Jul 4, 1776'],
    [{ year: 1776, month: 9 }, 'Sep 1776'],
    [{ year: 1776 }, '1776'],
    [{ year: -44, month: 3, day: 15 }, 'Mar 15, 44 BC'],
  ])('writes %o as %s', (date, text) => {
    expect(formatShortDate(date)).toBe(text);
  });

  it.each([
    [{ year: 1776, month: 7, day: 4 }, 'Jul 4'],
    [{ year: 1776, month: 9 }, 'Sep'],
    [{ year: 1776 }, '1776'],
  ])('writes %o without the year as %s', (date, text) => {
    expect(formatShortDate(date, { withYear: false })).toBe(text);
  });
});

describe('sortEvents', () => {
  const event = (id: string, date: TimelineDate) => ({
    id,
    title: id,
    date,
    place: 'Rome',
  });

  it('sorts from earliest to latest and keeps ties in order', () => {
    const events = [
      event('b', { year: 1865, month: 1 }),
      event('c', { year: 1865, month: 4 }),
      event('tie', { year: 1865 }),
      event('a', { year: -44 }),
    ];
    const sorted = sortEvents(events);
    expect(sorted.map(({ id }) => id)).toEqual(['a', 'b', 'tie', 'c']);
    expect(events[0]?.id).toBe('b');
    // The app's own fields are still there.
    expect(sorted[0]?.place).toBe('Rome');
  });
});
