import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { TimelineEvent } from '../timeline/dates';
import { EventList } from './EventList';

const events: TimelineEvent[] = [
  {
    id: 'richmond',
    title: 'The Fall of Richmond',
    date: { year: 1865, month: 4, day: 3 },
  },
  { id: 'paris', title: 'Treaty of Paris', date: { year: 1815 } },
  { id: 'tea', title: 'Boston Tea Party', date: { year: 1773, month: 12, day: 16 } },
];

const button = (name: RegExp) => screen.getByRole('button', { name });

describe('EventList', () => {
  it('lists events by date, with short dates', () => {
    render(<EventList events={events} onSelectedIdChange={() => {}} />);
    const items = within(screen.getByRole('list')).getAllByRole('button');
    expect(items.map((item) => item.textContent)).toEqual([
      'Dec 16, 1773Boston Tea Party',
      '1815Treaty of Paris',
      'Apr 3, 1865The Fall of Richmond',
    ]);
  });

  it('reports a press, even of the selected event', async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn();
    render(
      <EventList
        events={events}
        selectedId="paris"
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    expect(button(/Treaty/)).toHaveAttribute('aria-current', 'true');
    await user.click(button(/Treaty/));
    await user.click(button(/Richmond/));
    expect(onSelectedIdChange.mock.calls).toEqual([['paris'], ['richmond']]);
  });

  it('is one Tab stop, and the arrow keys move between events', async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn();
    render(
      <EventList
        events={events}
        selectedId="paris"
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    await user.tab();
    expect(button(/Treaty/)).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(button(/Richmond/)).toHaveFocus();
    await user.keyboard('{Home}');
    expect(button(/Tea Party/)).toHaveFocus();
    await user.keyboard('{End}{Enter}');
    expect(onSelectedIdChange).toHaveBeenLastCalledWith('richmond');
    await user.tab();
    expect(document.body).toHaveFocus();
  });

  it('passes native props, class names and the ref to the list', () => {
    const ref = createRef<HTMLOListElement>();
    render(
      <EventList
        ref={ref}
        aria-label="Events"
        className="mine"
        events={events}
        onSelectedIdChange={() => {}}
      />,
    );
    expect(ref.current).toBe(screen.getByRole('list', { name: 'Events' }));
    expect(ref.current).toHaveClass('ts-event-list', 'mine');
  });
});
