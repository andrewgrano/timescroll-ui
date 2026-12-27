import { describe, expect, it } from 'vitest';
import { dateToNumber, yearToNumber, type TimelineDate } from './dates';
import { getPosition, getRange, getTicks, getYearAt } from './scale';

const years = (...list: number[]): TimelineDate[] => list.map((year) => ({ year }));
const labels = (range: { start: number; end: number }, length: number) =>
  getTicks(range, length).flatMap(({ label }) => label ?? []);

describe('getRange', () => {
  it('rounds out to even years', () => {
    expect(getRange(years(1773, 1865, 1969))).toEqual({ start: 1770, end: 1970 });
    expect(getRange(years(1969, 1773))).toEqual({ start: 1770, end: 1970 });
  });

  it('leaves room around a single date', () => {
    expect(getRange(years(1865))).toEqual({ start: 1864, end: 1866 });
    expect(getRange([{ year: 1865, month: 7 }])).toEqual({ start: 1865, end: 1866 });
  });

  it('crosses from BC to AD', () => {
    // 500 BC is -499, because there is no year 0.
    expect(getRange(years(-490, 476))).toEqual({ start: -499, end: 500 });
  });

  it('lets the app set either side', () => {
    const dates = years(1773, 1969);
    expect(getRange(dates, { start: { year: 1700 } })?.start).toBe(1700);
    expect(getRange(dates, { end: { year: 2025 } })?.end).toBe(2026);
    expect(getRange([], { start: { year: 1700 }, end: { year: 1800 } })).toEqual({
      start: 1700,
      end: 1801,
    });
  });

  it('handles no dates and an end before the start', () => {
    expect(getRange([])).toBeNull();
    expect(() => getRange([], { start: { year: 1900 }, end: { year: 1800 } })).toThrow(
      'The end of a timeline has to be after its start.',
    );
  });
});

describe('getTicks', () => {
  it('counts in 1, 2 and 5, with more detail as the timeline gets longer', () => {
    const range = { start: 1770, end: 1970 };
    expect(labels(range, 400)).toEqual(['1800', '1850', '1900', '1950']);
    expect(labels(range, 800)).toHaveLength(10);
    expect(labels(range, 800).slice(0, 3)).toEqual(['1780', '1800', '1820']);
  });

  it('counts back from 1 BC and forward from AD 1', () => {
    expect(labels({ start: -299, end: 300 }, 600)).toEqual([
      '300 BC',
      '200 BC',
      '100 BC',
      'AD 1',
      'AD 100',
      'AD 200',
      'AD 300',
    ]);
    expect(labels({ start: -2, end: 3 }, 500)).toEqual([
      '3 BC',
      '2 BC',
      '1 BC',
      'AD 1',
      'AD 2',
      'AD 3',
    ]);
  });

  it('shows unlabeled months between single years', () => {
    const ticks = getTicks({ start: 1969, end: 1970 }, 80);
    expect(ticks).toHaveLength(13);
    expect(ticks.filter(({ label }) => label)).toEqual([
      { position: 0, label: '1969' },
      { position: 80, label: '1970' },
    ]);
  });

  it.each([1, 3, 7, 40, 196, 999, 12345, 4_000_000])(
    'spaces ticks evenly and readably over %d years',
    (span) => {
      for (const start of [-5000, -20, 1, 1500]) {
        for (const length of [300, 821, 4000]) {
          const range = { start, end: start + span };
          const ticks = getTicks(range, length);
          const positions = ticks.map(({ position }) => position);
          expect(Math.min(...positions)).toBeGreaterThanOrEqual(0);
          expect(Math.max(...positions)).toBeLessThanOrEqual(length + 1e-6);
          expect(ticks.length).toBeLessThan(length / 4);

          const labeled = ticks.filter(({ label }) => label);
          // Month names repeat, so compare where the labels are.
          expect(new Set(labeled.map(({ position }) => position)).size).toBe(
            labeled.length,
          );
          labeled.slice(1).forEach(({ position }, index) => {
            // Half the usual space is possible next to AD 1, between 2 BC and AD 2.
            expect(position - (labeled[index]?.position ?? 0)).toBeGreaterThanOrEqual(
              39.9,
            );
          });
        }
      }
    },
  );

  it('labels months once years are far enough apart, with the year on January', () => {
    const range = { start: 1773, end: 1775 };
    expect(labels(range, 200)).toEqual(['1773', '1774', '1775']);
    expect(labels(range, 400)).toEqual(['1773', 'Jul', '1774', 'Jul', '1775']);
    expect(labels(range, 700)).toEqual([
      '1773',
      'Apr',
      'Jul',
      'Oct',
      '1774',
      'Apr',
      'Jul',
      'Oct',
      '1775',
    ]);
    expect(labels(range, 2000)).toHaveLength(25);
    expect(labels(range, 2000).slice(0, 4)).toEqual(['1773', 'Feb', 'Mar', 'Apr']);
  });

  it('keeps every month as a tick, and marks month labels', () => {
    const ticks = getTicks({ start: 1773, end: 1774 }, 600);
    expect(ticks).toHaveLength(13);
    expect(ticks.filter(({ isMonth }) => isMonth).map(({ label }) => label)).toEqual([
      'Mar',
      'May',
      'Jul',
      'Sep',
      'Nov',
    ]);
  });

  it('places the Boston Tea Party just before 1774', () => {
    const range = { start: 1773, end: 1774 };
    const tea = getPosition(
      dateToNumber({ year: 1773, month: 12, day: 16 }),
      range,
      1000,
    );
    const december = getTicks(range, 1000).find(({ label }) => label === 'Dec');
    expect(december?.position).toBeLessThan(tea);
    expect(tea).toBeLessThan(1000);
  });

  it('labels months across BC and AD', () => {
    const years = getTicks({ start: yearToNumber(-1), end: 2 }, 2000)
      .filter(({ label, isMonth }) => label && !isMonth)
      .map(({ label }) => label);
    expect(years).toEqual(['1 BC', 'AD 1', 'AD 2']);
  });

  it('waits until the timeline has a length', () => {
    expect(getTicks({ start: 1770, end: 1970 }, 0)).toEqual([]);
  });
});

describe('getPosition', () => {
  it('places dates in proportion', () => {
    const range = { start: 1800, end: 1900 };
    expect(getPosition(dateToNumber({ year: 1800 }), range, 500)).toBe(0);
    expect(getPosition(dateToNumber({ year: 1825 }), range, 500)).toBe(125);
    expect(getPosition(dateToNumber({ year: 1900 }), range, 500)).toBe(500);
  });
});

describe('getYearAt', () => {
  it('is the year at a position, up to its last moment', () => {
    const range = { start: 1800, end: 1900 };
    expect(getYearAt(0, range, 1000)).toBe(1800);
    expect(getYearAt(9.9, range, 1000)).toBe(1800);
    expect(getYearAt(10, range, 1000)).toBe(1801);
    expect(getYearAt(505, range, 1000)).toBe(1850);
  });

  it('stays within the range', () => {
    const range = { start: 1800, end: 1900 };
    expect(getYearAt(-50, range, 1000)).toBe(1800);
    expect(getYearAt(2000, range, 1000)).toBe(1900);
  });

  it('goes from 1 BC to AD 1', () => {
    const range = { start: -10, end: 10 };
    expect(getYearAt(0, range, 200)).toBe(-11);
    expect(getYearAt(95, range, 200)).toBe(-2);
    expect(getYearAt(105, range, 200)).toBe(-1);
    expect(getYearAt(115, range, 200)).toBe(1);
  });
});
