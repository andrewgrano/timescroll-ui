export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

type Size = { width: number; height: number };
type Box = Size & { top: number; left: number };

const gap = 8;
const opposite = { top: 'bottom', right: 'left', bottom: 'top', left: 'right' } as const;

/**
 * Where to put a tooltip, in pixels from the top left of the screen. It goes to the other side
 * when it only fits there, and shifts along the button to stay on screen.
 */
export const getTooltipPosition = (
  trigger: Box,
  tooltip: Size,
  screen: Size,
  side: TooltipSide,
) => {
  const room = {
    top: trigger.top,
    right: screen.width - trigger.left - trigger.width,
    bottom: screen.height - trigger.top - trigger.height,
    left: trigger.left,
  };
  const isBeside = side === 'left' || side === 'right';
  const needed = (isBeside ? tooltip.width : tooltip.height) + gap;
  const flips = room[side] < needed && room[opposite[side]] >= needed;
  const actual = flips ? opposite[side] : side;

  const position = {
    top: trigger.top + (trigger.height - tooltip.height) / 2,
    left: trigger.left + (trigger.width - tooltip.width) / 2,
  };
  if (actual === 'top') position.top = trigger.top - tooltip.height - gap;
  if (actual === 'bottom') position.top = trigger.top + trigger.height + gap;
  if (actual === 'left') position.left = trigger.left - tooltip.width - gap;
  if (actual === 'right') position.left = trigger.left + trigger.width + gap;

  const keepIn = (value: number, max: number) =>
    Math.max(gap, Math.min(value, max - gap));
  return isBeside
    ? { ...position, top: keepIn(position.top, screen.height - tooltip.height) }
    : { ...position, left: keepIn(position.left, screen.width - tooltip.width) };
};
