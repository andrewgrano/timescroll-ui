import { describe, expect, it } from 'vitest';
import type { TimelineDate } from './dates';
import { dateToNumber } from './dates';
import { getLength, getTurns, LABEL_PITCH, spreadLabels } from './labels';
import { getPosition, getRange, getTicks } from './scale';
import { getMaxZoom, getSuggestedZoom } from './zoom';

const eventsIn = (...years: number[]) =>
  years.map((year, index) => ({
    id: String(index),
    title: `Event ${index}`,
    date: { year },
  }));

// The events on the "Timeline crowded" screen in Figma.
const crowded = eventsIn(
  1773,
  1815,
  1846,
  1851,
  1857,
  1861,
  1865,
  1871,
  1898,
  1914,
  1945,
  1969,
);
const availableSpace = 821;

/** How many events have a straight line to their label. */
const shareWithRoom = (events: { date: TimelineDate }[], zoom: number) => {
  const range = getRange(events.map(({ date }) => date));
  if (!range) return 1;
  const length = getLength(availableSpace, zoom);
  const dots = events
    .map(({ date }) => getPosition(dateToNumber(date), range, length))
    .sort((a, b) => a - b);
  const labels = spreadLabels(dots, { pitch: LABEL_PITCH, start: 0, end: length });
  const turns = getTurns(dots, labels, { from: 22, to: 62, step: 10 });
  return turns.filter((turn) => turn === null).length / turns.length;
};

describe('getSuggestedZoom', () => {
  it('gives most events room, and zooms in no more than it has to', () => {
    const zoom = getSuggestedZoom(crowded, { availableSpace });
    expect(shareWithRoom(crowded, 1)).toBeLessThan(0.75);
    expect(shareWithRoom(crowded, zoom)).toBeGreaterThanOrEqual(0.75);
    expect(shareWithRoom(crowded, zoom - 0.1)).toBeLessThan(0.75);
  });

  it('is 1 when every event already has room', () => {
    expect(getSuggestedZoom(eventsIn(1800, 1850, 1900), { availableSpace })).toBe(1);
  });

  it('ignores events that zooming cannot separate', () => {
    expect(getSuggestedZoom(eventsIn(1800, 1900, 1900, 1900), { availableSpace })).toBe(
      1,
    );
    expect(getSuggestedZoom(eventsIn(1900, 1900), { availableSpace })).toBe(1);
  });

  it('does not depend on the order of the events', () => {
    expect(getSuggestedZoom([...crowded].reverse(), { availableSpace })).toBe(
      getSuggestedZoom(crowded, { availableSpace }),
    );
  });

  it('zooms in less when there is more space', () => {
    expect(getSuggestedZoom(crowded, { availableSpace: 2000 })).toBeLessThan(
      getSuggestedZoom(crowded, { availableSpace }),
    );
  });

  it('is 1 with nothing to show or nowhere to show it', () => {
    expect(getSuggestedZoom([], { availableSpace })).toBe(1);
    expect(getSuggestedZoom(crowded, { availableSpace: 0 })).toBe(1);
  });
});

describe('getMaxZoom', () => {
  it('stops where every month has a label, at both widths', () => {
    const maxZoom = getMaxZoom(crowded, { availableSpace });
    const range = getRange(crowded.map(({ date }) => date));
    if (!range) throw new Error('No range');
    for (const pitch of [LABEL_PITCH, 52]) {
      const labeledAt = (zoom: number) =>
        getTicks(range, getLength(availableSpace, zoom, pitch)).every(
          ({ label }) => label,
        );
      expect(labeledAt(maxZoom)).toBe(true);
      expect(labeledAt(maxZoom * 0.9)).toBe(false);
    }
  });

  it('is never below 1, and is 1 until the height is known', () => {
    expect(getMaxZoom(eventsIn(1865), { availableSpace: 100_000 })).toBe(1);
    expect(getMaxZoom(crowded, { availableSpace: 0 })).toBe(1);
  });

  it('keeps the suggested zoom within the limit', () => {
    const close = eventsIn(1865, 1865, 1866);
    const space = 100;
    expect(getSuggestedZoom(close, { availableSpace: space })).toBeLessThanOrEqual(
      getMaxZoom(close, { availableSpace: space }),
    );
  });
});
