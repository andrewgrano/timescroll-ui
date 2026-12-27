import { describe, expect, it } from 'vitest';
import { getTooltipPosition } from './position';

const screen = { width: 400, height: 300 };
const tooltip = { width: 100, height: 24 };
const button = (left: number, top: number) => ({ left, top, width: 32, height: 32 });

describe('getTooltipPosition', () => {
  it('centers the tooltip 8px from the button on each side', () => {
    const middle = button(184, 134);
    const at = (side: 'top' | 'right' | 'bottom' | 'left') =>
      getTooltipPosition(middle, tooltip, screen, side);
    expect(at('top')).toEqual({ top: 102, left: 150 });
    expect(at('bottom')).toEqual({ top: 174, left: 150 });
    expect(at('left')).toEqual({ top: 138, left: 76 });
    expect(at('right')).toEqual({ top: 138, left: 224 });
  });

  it('switches sides when there is only room on the other', () => {
    expect(getTooltipPosition(button(360, 134), tooltip, screen, 'right').left).toBe(252);
    expect(getTooltipPosition(button(184, 260), tooltip, screen, 'bottom').top).toBe(228);
  });

  it('stays on its side when neither has room', () => {
    const wide = { width: 390, height: 24 };
    expect(getTooltipPosition(button(184, 134), wide, screen, 'right').left).toBe(224);
  });

  it('shifts along the button to stay on screen', () => {
    expect(getTooltipPosition(button(360, 134), tooltip, screen, 'bottom').left).toBe(
      292,
    );
    expect(getTooltipPosition(button(0, 134), tooltip, screen, 'bottom').left).toBe(8);
    expect(getTooltipPosition(button(184, 0), tooltip, screen, 'left').top).toBe(8);
  });
});
