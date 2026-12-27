import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from './SegmentedControl';

const eras = [
  { value: 'bc', label: 'BC' },
  { value: 'ad', label: 'AD' },
];

const Era = ({ onValueChange }: { onValueChange?: (value: string) => void }) => {
  const [value, setValue] = useState('ad');
  return (
    <SegmentedControl
      aria-label="Era"
      options={eras}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
    />
  );
};

describe('SegmentedControl', () => {
  it('is a named group of radio buttons with one checked', () => {
    render(<Era />);
    expect(screen.getByRole('radiogroup', { name: 'Era' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'AD' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'BC' })).not.toBeChecked();
  });

  it('reports a click', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Era onValueChange={onValueChange} />);
    await user.click(screen.getByText('BC'));
    expect(onValueChange).toHaveBeenCalledWith('bc');
    expect(screen.getByRole('radio', { name: 'BC' })).toBeChecked();
  });

  it('moves between options with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<Era />);
    await user.tab();
    expect(screen.getByRole('radio', { name: 'AD' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: 'BC' })).toBeChecked();
  });

  it('warns when it has no name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const props = { options: eras, value: 'ad', onValueChange: () => {} };
    const { rerender } = render(<SegmentedControl {...props} aria-label="Era" />);
    expect(warn).not.toHaveBeenCalled();
    rerender(<SegmentedControl {...props} />);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it('passes native props, class names and the ref to the group', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <SegmentedControl
        ref={ref}
        aria-label="Era"
        className="mine"
        id="era"
        options={eras}
        value="ad"
        onValueChange={() => {}}
      />,
    );
    const group = screen.getByRole('radiogroup');
    expect(ref.current).toBe(group);
    expect(group).toHaveClass('ts-segmented-control', 'mine');
    expect(group).toHaveAttribute('id', 'era');
  });
});
