import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Button } from '../button/Button';
import { ShareIcon } from '../icons';
import { Tooltip } from './Tooltip';

const renderShare = (props = {}) => {
  render(
    <Tooltip>
      <Button aria-label="Share" leadingIcon={<ShareIcon />} {...props} />
    </Tooltip>,
  );
  return screen.getByRole('button', { name: 'Share' });
};

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const tooltip = () => screen.queryByText('Share');

/** jsdom doesn't know whether the keyboard or the mouse moved the focus. */
const focusWith = (button: HTMLElement, input: 'keyboard' | 'mouse') => {
  vi.spyOn(button, 'matches').mockReturnValue(input === 'keyboard');
  act(() => button.focus());
};

describe('Tooltip', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('shows the name of the button after a short hover', () => {
    const button = renderShare();
    fireEvent.pointerEnter(button, { pointerType: 'mouse' });
    wait(300);
    expect(tooltip()).not.toBeInTheDocument();
    wait(100);
    expect(tooltip()).toBeInTheDocument();
    // The button already has this name, so screen readers skip the tooltip.
    expect(tooltip()).toHaveAttribute('aria-hidden', 'true');

    fireEvent.pointerLeave(button);
    wait(100);
    expect(tooltip()).not.toBeInTheDocument();
  });

  it('stays while the mouse is on the tooltip', () => {
    const button = renderShare();
    fireEvent.pointerEnter(button, { pointerType: 'mouse' });
    wait(400);
    fireEvent.pointerLeave(button);
    fireEvent.pointerEnter(tooltip()!);
    wait(1000);
    expect(tooltip()).toBeInTheDocument();
    fireEvent.pointerLeave(tooltip()!);
    wait(100);
    expect(tooltip()).not.toBeInTheDocument();
  });

  it('shows at once on keyboard focus, until the focus leaves', () => {
    const button = renderShare();
    focusWith(button, 'keyboard');
    expect(tooltip()).toBeInTheDocument();
    fireEvent.pointerEnter(button, { pointerType: 'mouse' });
    fireEvent.pointerLeave(button);
    wait(1000);
    expect(tooltip()).toBeInTheDocument();
    act(() => button.blur());
    expect(tooltip()).not.toBeInTheDocument();
  });

  it('hides on Escape, on scroll and on press', () => {
    const button = renderShare();
    const open = () => {
      fireEvent.pointerEnter(button, { pointerType: 'mouse' });
      wait(400);
      expect(tooltip()).toBeInTheDocument();
    };
    open();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(tooltip()).not.toBeInTheDocument();
    open();
    fireEvent.scroll(window);
    expect(tooltip()).not.toBeInTheDocument();
    open();
    fireEvent.pointerDown(button);
    expect(tooltip()).not.toBeInTheDocument();
  });

  it('does not show on touch, or on focus from a mouse', () => {
    const button = renderShare();
    fireEvent.pointerEnter(button, { pointerType: 'touch' });
    wait(1000);
    focusWith(button, 'mouse');
    expect(tooltip()).not.toBeInTheDocument();
  });

  it("keeps the button's own handlers", () => {
    const onFocus = vi.fn();
    const onPointerEnter = vi.fn();
    const button = renderShare({ onFocus, onPointerEnter });
    fireEvent.pointerEnter(button);
    focusWith(button, 'keyboard');
    expect(onPointerEnter).toHaveBeenCalledOnce();
    expect(onFocus).toHaveBeenCalledOnce();
  });

  it('warns when the button has no aria-label', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    render(
      <Tooltip>
        <Button>Share</Button>
      </Tooltip>,
    );
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });
});
