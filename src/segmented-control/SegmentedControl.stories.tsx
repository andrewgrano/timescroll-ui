import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SegmentedControl } from './SegmentedControl';

/**
 * One choice from a few, side by side. Options share the width equally and don't wrap, so four
 * short labels fit on a phone. For more, use a Select. It is a group of radio buttons, so Tab reaches
 * the selected option and the arrow keys change it.
 */
const meta = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Visibility',
    options: [
      { value: 'private', label: 'Private' },
      { value: 'public', label: 'Public' },
    ],
    value: 'private',
    onValueChange: () => {},
  },
} satisfies Meta<typeof SegmentedControl>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  argTypes: { value: { control: false } },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return <SegmentedControl {...args} value={value} onValueChange={setValue} />;
  },
};

export const FourOptions: Story = {
  render: function Render() {
    const [value, setValue] = useState('month');
    return (
      <SegmentedControl
        aria-label="Zoom"
        options={[
          { value: 'decade', label: 'Decade' },
          { value: 'year', label: 'Year' },
          { value: 'month', label: 'Month' },
          { value: 'day', label: 'Day' },
        ]}
        value={value}
        onValueChange={setValue}
      />
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
