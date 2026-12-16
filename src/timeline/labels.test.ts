import { describe, expect, it } from 'vitest';
import { getTurns, spreadLabels } from './labels';

// Measured from the "Timeline crowded" screen in Figma, 1773 to 1969.
const figma = {
  dots: [79, 213, 312, 328, 347, 360, 372, 392, 478, 528, 627, 704],
  labels: [79, 202, 244, 286, 328, 370, 412, 454, 496, 538, 627, 704],
  turns: [null, 22, 32, 42, 52, 62, 52, 42, 32, 22, null, null],
};
const space = { pitch: 42, start: 0, end: 821 };
const turnSpace = { from: 22, to: 62, step: 10 };

/** The same "random" numbers on every run. */
const createRandom = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

const randomTimelines = Array.from({ length: 2000 }, (_, seed) => {
  const random = createRandom(seed + 1);
  const count = 1 + Math.floor(random() * 25);
  // Squaring bunches the dots up, and rounding makes some land on the same spot.
  return Array.from({ length: count }, () => Math.round(random() ** 2 * 800)).sort(
    (a, b) => a - b,
  );
});

describe('spreadLabels', () => {
  it('matches the crowded timeline in Figma', () => {
    expect(spreadLabels(figma.dots, space)).toEqual(figma.labels);
  });

  it('leaves labels alone when they have room', () => {
    expect(spreadLabels([50, 100, 300], space)).toEqual([50, 100, 300]);
    expect(spreadLabels([], space)).toEqual([]);
  });

  it('stays inside the timeline when it can', () => {
    expect(spreadLabels([2, 4, 6], { ...space, start: 20 })).toEqual([20, 62, 104]);
    expect(spreadLabels([815, 818, 821], { ...space, end: 800 })).toEqual([
      716, 758, 800,
    ]);
  });

  it('runs past the end when the labels need more room', () => {
    expect(spreadLabels([10, 20, 30], { pitch: 42, start: 0, end: 50 })).toEqual([
      0, 42, 84,
    ]);
  });

  it('never overlaps, for any timeline', () => {
    for (const dots of randomTimelines) {
      const labels = spreadLabels(dots, space);
      expect(labels).toHaveLength(dots.length);
      labels.slice(1).forEach((label, index) => {
        expect(label - (labels[index] ?? 0)).toBeGreaterThanOrEqual(42 - 1e-6);
      });
    }
  });

  it('moves labels as little as possible', () => {
    // Nudging any run of labels must either make some overlap or move them farther in total.
    const cost = (dots: number[], labels: number[]) =>
      dots.reduce((sum, dot, index) => sum + ((labels[index] ?? 0) - dot) ** 2, 0);
    for (const dots of randomTimelines.slice(0, 200)) {
      const labels = spreadLabels(dots, { pitch: 42, start: -Infinity, end: Infinity });
      for (let from = 0; from < labels.length; from += 1) {
        for (let to = from; to < labels.length; to += 1) {
          for (const nudge of [-0.5, 0.5]) {
            const other = labels.map((label, index) =>
              index >= from && index <= to ? label + nudge : label,
            );
            const fits = other.every(
              (label, index) =>
                index === 0 || label - (other[index - 1] ?? 0) >= 42 - 1e-9,
            );
            if (fits) {
              expect(cost(dots, other)).toBeGreaterThanOrEqual(cost(dots, labels) - 1e-6);
            }
          }
        }
      }
    }
  });
});

describe('getTurns', () => {
  it('matches the bent lines in Figma', () => {
    expect(getTurns(figma.dots, figma.labels, turnSpace)).toEqual(figma.turns);
  });

  it('squeezes the turns together when many lines bend', () => {
    const dots = Array<number>(21).fill(450);
    const labels = spreadLabels(dots, { ...space, end: 900 });
    const turns = getTurns(dots, labels, turnSpace);
    expect(turns[10]).toBeNull();
    expect(turns[0]).toBe(22);
    expect(turns[9]).toBe(62);
    expect(turns[11]).toBe(62);
    expect(turns[20]).toBe(22);
  });

  it('never crosses two lines, for any timeline', () => {
    for (const dots of randomTimelines) {
      const labels = spreadLabels(dots, space);
      const turns = getTurns(dots, labels, turnSpace);
      const lines = dots.map((dot, index) => {
        const label = labels[index] ?? dot;
        const turn = turns[index];
        return { dot, label: turn == null ? dot : label, turn: turn ?? 72 };
      });
      for (const a of lines) {
        for (const b of lines) {
          if (a === b) continue;
          const [low, high] = [Math.min(a.dot, a.label), Math.max(a.dot, a.label)];
          const inside = (position: number) =>
            position > low + 1e-6 && position < high - 1e-6;
          // Does the part of `a` that runs along the timeline hit a flat part of `b`?
          const hitsStart = inside(b.dot) && a.turn < b.turn - 1e-6;
          const hitsEnd = inside(b.label) && a.turn > b.turn + 1e-6;
          expect(hitsStart || hitsEnd).toBe(false);
        }
      }
    }
  });
});
