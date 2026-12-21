import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { americanEvents } from '../../stories/events';
import { EventList } from './EventList';

/**
 * A timeline's events as a plain list, for scanning and editing. It takes the same events as
 * `Timeline` and lists them by date. Pressing an event calls `onSelectedIdChange`, such as to
 * open it in a Dialog. The arrow keys move between events, and Home and End go to the first
 * and last.
 */
const meta = {
  title: 'Components/EventList',
  component: EventList,
  tags: ['autodocs'],
  args: { events: americanEvents, onSelectedIdChange: () => {} },
  argTypes: { events: { control: false } },
} satisfies Meta<typeof EventList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: function Render(args) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    return (
      <div className="doc-list-card">
        <EventList
          {...args}
          aria-label="Events"
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
        />
      </div>
    );
  },
};

/** Below 480px the date column narrows, and long titles wrap. */
export const Narrow: Story = {
  render: (args) => (
    <div className="doc-list-card" style={{ width: 358 }}>
      <EventList {...args} aria-label="Events" selectedId={args.events[2]?.id} />
    </div>
  ),
};
