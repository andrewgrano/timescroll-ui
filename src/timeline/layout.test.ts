import { describe, expect, it } from 'vitest';
import { getVisibleEvents, type TimelineDate, type TimelineEvent } from './dates';
import { getLayout } from './layout';

const event = (year: number): TimelineEvent => ({
  id: String(year),
  title: `Event in ${year}`,
  date: { year },
});
const options = {
  layout: 'scaled',
  zoom: 1,
  availableSpace: 600,
  breadth: 800,
} as const;

describe('getLayout', () => {
  it('fits the available space at zoom 1 and grows with the zoom', () => {
    const events = [1800, 1850, 1900].map(event);
    expect(getLayout(events, options).size).toBe(600);
    expect(getLayout(events, { ...options, zoom: 2 }).size).toBe(1200);
  });

  it('grows when there are too many labels to fit', () => {
    const events = Array.from({ length: 50 }, (_, index) => event(1800 + index));
    const { size, placements } = getLayout(events, options);
    expect(size).toBe(50 * 42);
    placements.forEach(({ label }, index) => {
      const next = placements[index + 1];
      if (next) expect(next.label - label).toBeGreaterThanOrEqual(42 - 0.001);
    });
  });

  it('keeps whole labels inside the timeline', () => {
    const { size, placements } = getLayout([1800, 1900].map(event), options);
    expect(placements[0]?.label).toBeGreaterThanOrEqual(21);
    expect(placements[1]?.label).toBeLessThanOrEqual(size - 21);
  });

  it('spaces stacked events evenly and ignores the zoom', () => {
    const events = [1800, 1801, 1900].map(event);
    const stacked = getLayout(events, { ...options, layout: 'stacked', zoom: 5 });
    expect(stacked.placements.map(({ label }) => label)).toEqual([32, 96, 160]);
    expect(stacked.placements.every(({ dot, label }) => dot === label)).toBe(true);
    expect(stacked.ticks).toEqual([]);
    expect(stacked.size).toBe(192);
  });

  it('uses taller labels and shorter lines in a narrow space', () => {
    const events = Array.from({ length: 20 }, (_, index) => event(1800 + index));
    const { isNarrow, leader, size, placements } = getLayout(events, {
      ...options,
      breadth: 390,
    });
    expect(isNarrow).toBe(true);
    expect(leader).toBe(24);
    expect(size).toBe(20 * 52);
    for (const { turn } of placements) expect(turn ?? 0).toBeLessThan(24);
  });

  it('has room for nothing but ticks when there are no events', () => {
    expect(getLayout([], options)).toMatchObject({ ticks: [], placements: [] });
    const range = { start: { year: 1800 }, end: { year: 1900 } };
    const { ticks, placements } = getLayout([], { ...options, ...range });
    expect(placements).toEqual([]);
    expect(ticks.length).toBeGreaterThan(0);
  });
});

describe('getVisibleEvents', () => {
  const events = [1900, 1800, 1850].map(event);
  const years = (range?: Parameters<typeof getVisibleEvents>[1]) =>
    getVisibleEvents(events, range).map(({ date }) => date.year);

  it('sorts the events and leaves out those outside the range', () => {
    expect(years()).toEqual([1800, 1850, 1900]);
    expect(years({ start: { year: 1850 } })).toEqual([1850, 1900]);
    expect(years({ end: { year: 1850 } })).toEqual([1800, 1850]);
    expect(years({ start: { year: 1801 }, end: { year: 1849 } })).toEqual([]);
  });

  it('includes the whole year, month or day of the end', () => {
    const dates = [
      { year: 1865, month: 4, day: 3 },
      { year: 1865, month: 4, day: 30 },
      { year: 1865, month: 5, day: 1 },
      { year: 1865, month: 12, day: 31 },
      { year: 1866 },
    ];
    const count = (end: TimelineDate) =>
      getVisibleEvents(
        dates.map((date, index) => ({ id: String(index), title: '', date })),
        { end },
      ).length;
    expect(count({ year: 1865 })).toBe(4);
    expect(count({ year: 1865, month: 12 })).toBe(4);
    expect(count({ year: 1865, month: 4 })).toBe(2);
    expect(count({ year: 1865, month: 4, day: 3 })).toBe(1);
  });

  it('can end in the year it starts, also around the missing year 0', () => {
    const year = { year: -1 };
    const ends = [{ year: -1, month: 6 }, { year: 1 }].map((date, index) => ({
      id: String(index),
      title: '',
      date,
    }));
    expect(getVisibleEvents(ends, { start: year, end: year })).toHaveLength(1);
  });
});
