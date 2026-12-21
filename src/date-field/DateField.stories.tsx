import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { formatDate, type TimelineDate } from '../timeline/dates';
import { DateField } from './DateField';

/**
 * The parts of a `TimelineDate`: a year, BC or AD, and an optional month and day. It reports
 * `undefined` while the year is empty or not a number, so the app can show an error.
 */
const meta = {
  title: 'Components/DateField',
  component: DateField,
  tags: ['autodocs'],
  args: {
    label: 'Date',
    helper: 'Month and day are optional.',
    value: { year: 1865, month: 4, day: 3 },
    onValueChange: () => {},
  },
} satisfies Meta<typeof DateField>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  argTypes: { value: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState<TimelineDate | undefined>(args.value);
    return (
      <div className="doc-stack">
        <DateField {...args} value={value} onValueChange={setValue} />
        <p
          style={{
            margin: 0,
            color: 'var(--ts-text-secondary)',
            font: 'var(--ts-type-meta)',
          }}
        >
          {value ? formatDate(value) : 'No date yet'}
        </p>
      </div>
    );
  },
};

export const YearOnly: Story = {
  args: { value: { year: -44 } },
};

export const WithError: Story = {
  args: { value: undefined, helper: undefined, error: 'Enter a year.' },
};
