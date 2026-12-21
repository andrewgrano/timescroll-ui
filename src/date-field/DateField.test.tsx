import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { TimelineDate } from '../timeline/dates';
import { DateField } from './DateField';

const Controlled = ({
  initial,
  onValueChange,
}: {
  initial?: TimelineDate;
  onValueChange: (value: TimelineDate | undefined) => void;
}) => {
  const [value, setValue] = useState(initial);
  return (
    <>
      <DateField
        label="Date"
        helper="Month and day are optional."
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange(next);
        }}
      />
      <button type="button" onClick={() => setValue({ year: 1969, month: 7 })}>
        Reset
      </button>
    </>
  );
};

describe('DateField', () => {
  it('is a named group with a described year, era, month and day', () => {
    render(<Controlled onValueChange={() => {}} />);
    const group = screen.getByRole('group', { name: 'Date' });
    expect(group).toHaveAccessibleDescription('Month and day are optional.');
    expect(screen.getByRole('textbox', { name: 'Year' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'AD' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Month' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Day' })).toBeDisabled();
  });

  it('reports a year, and nothing while the year is empty', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Controlled onValueChange={onValueChange} />);
    const year = screen.getByRole('textbox', { name: 'Year' });
    await user.type(year, '44');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 44 });
    await user.click(screen.getByText('BC'));
    expect(onValueChange).toHaveBeenLastCalledWith({ year: -44 });
    await user.clear(year);
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);
  });

  it('adds a month and day, and keeps the day within the month', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Controlled initial={{ year: 1865 }} onValueChange={onValueChange} />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Month' }), 'Mar');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Day' }), '31');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1865, month: 3, day: 31 });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Month' }), 'Feb');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1865, month: 2, day: 29 });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Month' }), 'Month');
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 1865 });
  });

  it('shows a new value from the app', async () => {
    const user = userEvent.setup();
    render(<Controlled initial={{ year: -44 }} onValueChange={() => {}} />);
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByRole('textbox', { name: 'Year' })).toHaveValue('1969');
    expect(screen.getByRole('radio', { name: 'AD' })).toBeChecked();
    expect(screen.getByRole('combobox', { name: 'Month' })).toHaveValue('7');
  });

  it('marks the year invalid when there is an error', () => {
    render(
      <DateField
        label="Date"
        error="Enter a year."
        value={undefined}
        onValueChange={() => {}}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'Year' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('group', { name: 'Date' })).toHaveAccessibleDescription(
      'Enter a year.',
    );
  });

  it('passes native props, class names and the ref to the fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(
      <DateField
        ref={ref}
        label="Date"
        className="mine"
        value={undefined}
        onValueChange={() => {}}
      />,
    );
    expect(ref.current).toBe(screen.getByRole('group'));
    expect(ref.current).toHaveClass('ts-date-field', 'mine');
  });
});
