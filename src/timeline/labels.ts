/** The height of a label plus the space after it. */
export const LABEL_PITCH = 42;

/**
 * The length of the line from the first moment to the last. Half a label fits before it and
 * half after it, so labels at the ends aren't cut off.
 */
export const getLength = (availableSpace: number, zoom: number, pitch = LABEL_PITCH) =>
  Math.max(0, availableSpace * zoom - pitch);

type Space = {
  /** The least space between the centers of two labels. */
  pitch: number;
  /** The center of the first label can't be before this. */
  start: number;
  /** The center of the last label can't be after this, unless the labels need more room. */
  end: number;
};

/**
 * Moves labels apart so none overlap, keeping each as close to its dot as possible. Takes the
 * positions of the dots, in order, and returns the centers of the labels.
 *
 * Labels that touch form a group, and a group sits at the average of where its labels want to
 * be. That moves them the least in total (least squares), and is known as isotonic regression.
 */
export const spreadLabels = (dots: readonly number[], { pitch, start, end }: Space) => {
  // Taking the pitch away turns "at least a pitch apart" into "in order".
  const groups: { sum: number; count: number }[] = [];
  dots.forEach((dot, index) => {
    let group = { sum: dot - index * pitch, count: 1 };
    let previous = groups.at(-1);
    while (previous && previous.sum / previous.count >= group.sum / group.count) {
      group = { sum: previous.sum + group.sum, count: previous.count + group.count };
      groups.pop();
      previous = groups.at(-1);
    }
    groups.push(group);
  });

  const latest = Math.max(start, end - (dots.length - 1) * pitch);
  return groups
    .flatMap(({ sum, count }) =>
      Array<number>(count).fill(Math.min(Math.max(sum / count, start), latest)),
    )
    .map((position, index) => position + index * pitch);
};

type Turns = {
  /** The first place a line can turn, measured from its dot. */
  from: number;
  /** The last place a line can turn. */
  to: number;
  /** The space between turns when there is enough room. */
  step: number;
};

/** A line stays straight when its label moved less than this. A tiny bend looks like a glitch. */
const STRAIGHT = 4;

/**
 * Where the line from each dot turns toward its label, or null when the line is straight.
 *
 * Neighbors that bend the same way turn one after another so their lines never cross. The line
 * farthest out turns first, which looks like a fan.
 */
export const getTurns = (
  dots: readonly number[],
  labels: readonly number[],
  { from, to, step }: Turns,
): (number | null)[] => {
  const directions = dots.map((dot, index) => {
    const moved = (labels[index] ?? dot) - dot;
    return Math.abs(moved) < STRAIGHT ? 0 : Math.sign(moved);
  });

  const turns: (number | null)[] = [];
  while (turns.length < directions.length) {
    const first = turns.length;
    const direction = directions[first];
    const next = directions.findIndex(
      (other, index) => index > first && other !== direction,
    );
    const count = (next === -1 ? directions.length : next) - first;
    const space = Math.min(step, (to - from) / Math.max(1, count - 1));
    for (let index = 0; index < count; index += 1) {
      const fromOutside = direction === 1 ? count - 1 - index : index;
      turns.push(direction === 0 ? null : from + fromOutside * space);
    }
  }
  return turns;
};
