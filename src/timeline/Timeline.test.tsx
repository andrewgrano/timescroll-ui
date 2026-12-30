import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { TimelineEvent } from './dates';
import { Timeline, type TimelineActions, type TimelineProps } from './Timeline';

const events: TimelineEvent[] = [
  { id: 'c', title: 'Third', date: { year: 1900 } },
  { id: 'a', title: 'First', date: { year: 1800, month: 4, day: 3 } },
  { id: 'b', title: 'Second', date: { year: 1850 }, dateLabel: 'c. 1850' },
];

const Example = ({
  start = null,
  ...props
}: Omit<Partial<TimelineProps>, 'start'> & { start?: string | null }) => {
  const [selectedId, setSelectedId] = useState(start);
  return (
    <>
      <Timeline
        events={events}
        {...props}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
      />
      <button type="button" onClick={() => setSelectedId('c')}>
        Select third
      </button>
      <button type="button" onClick={() => setSelectedId(null)}>
        Clear
      </button>
    </>
  );
};

const eventButton = (title: string) =>
  screen.getByRole('button', { name: new RegExp(`^${title},`) });

// jsdom has no layout, so give every element the size of a 300px tall timeline.
const scrollTo = vi.fn();
let width = 800;
beforeEach(() => {
  width = 800;
  scrollTo.mockClear();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(300);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => width);
  HTMLElement.prototype.scrollTo = scrollTo;
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Timeline', () => {
  it('lists the events in order, with their full dates', () => {
    render(<Example />);
    const list = within(screen.getByRole('group', { name: 'Timeline' })).getByRole(
      'list',
    );
    const buttons = within(list).getAllByRole('button');
    const names = ['First, April 3, 1800', 'Second, c. 1850', 'Third, 1900'];
    expect(buttons).toHaveLength(3);
    buttons.forEach((button, index) => {
      expect(button).toHaveAccessibleName(names[index]);
    });
    expect(screen.getByText('1800', { selector: '.ts-timeline-date' })).toBeVisible();
  });

  it('shows the month and day once the ruler shows months', () => {
    // Two years in 300px leave room for months.
    render(<Example events={[events[1]!, { ...events[0]!, date: { year: 1801 } }]} />);
    expect(
      screen.getByText('Apr 3, 1800', { selector: '.ts-timeline-date' }),
    ).toBeVisible();
    expect(screen.getByText('1801', { selector: '.ts-timeline-date' })).toBeVisible();
  });

  it('leaves the year out of month dates when narrow', () => {
    width = 400;
    render(<Example events={[events[1]!, { ...events[0]!, date: { year: 1801 } }]} />);
    expect(screen.getByText('Apr 3', { selector: '.ts-timeline-date' })).toBeVisible();
    expect(screen.getByText('1801', { selector: '.ts-timeline-date' })).toBeVisible();
    expect(eventButton('First')).toHaveAccessibleName('First, April 3, 1800');
  });

  it('tells screen readers how to move between events', () => {
    render(<Example />);
    expect(eventButton('First')).toHaveAccessibleDescription(
      'Use the up and down arrows to move between events, and Enter to select one.',
    );
  });

  it('asks the app to select an event and does not change by itself', async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn();
    render(
      <Timeline events={events} selectedId="a" onSelectedIdChange={onSelectedIdChange} />,
    );
    await user.click(eventButton('First'));
    expect(onSelectedIdChange).not.toHaveBeenCalled();
    await user.click(eventButton('Second'));
    expect(onSelectedIdChange.mock.calls).toEqual([['b']]);
    expect(eventButton('First')).toHaveAttribute('aria-current', 'true');
    expect(eventButton('Second')).not.toHaveAttribute('aria-current');
  });

  it('is one Tab stop, and moves between events with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(eventButton('First')).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(eventButton('First')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(eventButton('Second')).toHaveFocus();
    await user.keyboard('{End}{ArrowDown}');
    expect(eventButton('Third')).toHaveFocus();
    await user.keyboard('{Home}{ArrowDown}{Enter}');
    expect(eventButton('Second')).toHaveAttribute('aria-current', 'true');
    expect(eventButton('Second')).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Select third' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(eventButton('Second')).toHaveFocus();
  });

  it('starts at the selected event with Tab, also when the app changes it', async () => {
    const user = userEvent.setup();
    render(<Example start="b" />);
    await user.tab();
    expect(eventButton('Second')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Select third' }));
    await user.tab({ shift: true });
    expect(eventButton('Third')).toHaveFocus();
  });

  it('announces a selection made outside the timeline, but not one made in it', async () => {
    const user = userEvent.setup();
    render(<Example start="a" />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'Select third' }));
    expect(screen.getByRole('status')).toHaveTextContent('Third, 1900');
    await user.click(eventButton('Second'));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('scrolls to the selected event only when it is out of view', async () => {
    const user = userEvent.setup();
    render(<Example start="a" zoom={4} />);
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Select third' }));
    expect(scrollTo).toHaveBeenCalledOnce();
    expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ behavior: 'smooth' });
  });

  it('scrolls the selected event out from under a card that covers the bottom', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Example start="a" />);
    await user.click(eventButton('Second'));
    // Everything fits, and nothing is covered.
    expect(scrollTo).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Clear' }));

    rerender(<Example start="a" style={{ scrollPaddingBottom: 160 }} />);
    await user.click(eventButton('Second'));
    // The top 140px are uncovered, so an event at 150px goes 70px from the top.
    expect(scrollTo).toHaveBeenCalledOnce();
    expect(scrollTo.mock.calls[0]?.[0]).toMatchObject({ top: 150 - 70 });
    expect(container.querySelector('.ts-timeline-content + div')).toHaveStyle({
      height: '160px',
    });
  });

  it('starts at the selected event, and jumps there with reduced motion', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const user = userEvent.setup();
    render(<Example start="b" zoom={10} />);
    expect(scrollTo.mock.lastCall?.[0]).toMatchObject({ behavior: 'instant' });
    await user.click(screen.getByRole('button', { name: 'Select third' }));
    expect(scrollTo.mock.lastCall?.[0]).toMatchObject({ behavior: 'instant' });
  });

  it('lets the app focus an event', () => {
    const actions = createRef<TimelineActions>();
    render(<Example actionsRef={actions} />);
    act(() => actions.current?.focusEvent('b'));
    expect(eventButton('Second')).toHaveFocus();
    act(() => actions.current?.focusEvent('missing'));
    expect(eventButton('Second')).toHaveFocus();
  });

  it('draws the connector only when asked to and there is room', () => {
    const connector = () => document.querySelector('.ts-timeline-connector');
    const { unmount } = render(<Example start="a" showConnector />);
    expect(connector()).toBeInTheDocument();
    unmount();
    width = 390;
    render(<Example start="a" showConnector />);
    expect(connector()).not.toBeInTheDocument();
  });

  it('hides events outside the start and end', () => {
    render(
      <Timeline
        events={events}
        start={{ year: 1850 }}
        end={{ year: 1890 }}
        onSelectedIdChange={() => {}}
      />,
    );
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('works without events, or with a selection that is missing', () => {
    const { rerender } = render(<Timeline events={[]} onSelectedIdChange={() => {}} />);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    rerender(<Timeline events={events} selectedId="x" onSelectedIdChange={() => {}} />);
    expect(eventButton('First')).toHaveAttribute('tabindex', '0');
  });

  it('passes props and the ref to the root', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Timeline
        ref={ref}
        events={events}
        onSelectedIdChange={() => {}}
        aria-label="Wars"
        className="mine"
        id="wars"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('group', { name: 'Wars' }));
    expect(ref.current).toHaveClass('ts-timeline', 'mine');
    expect(ref.current).toHaveAttribute('id', 'wars');
  });

  it('attaches a ref once, not on every render', () => {
    const ref = vi.fn();
    const props = { ref, events, onSelectedIdChange: () => {} };
    const { rerender } = render(<Timeline {...props} />);
    rerender(<Timeline {...props} selectedId="a" />);
    expect(ref).toHaveBeenCalledOnce();
  });

  it('shows the current year over the ruler while scrolling', () => {
    // The marker's middle is 48px from the top of the screen, and the track moves up under it.
    let scrolled = 0;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
      function getRect(this: HTMLElement) {
        return this.classList.contains('ts-timeline-marker')
          ? new DOMRect(0, 36, 80, 24)
          : new DOMRect(0, -scrolled, 800, 3000);
      },
    );
    const { container } = render(<Example zoom={10} />);
    const marker = container.querySelector('.ts-timeline-marker');
    expect(marker).toHaveAttribute('aria-hidden', 'true');
    expect(marker).toHaveTextContent('1800');
    // At the very top it would cover the first event.
    expect(marker).not.toHaveAttribute('data-visible');

    // The ruler goes from 1800 to 1900 in 3000px, with 21px left over at each end.
    scrolled = 21 + 2958 / 2 - 48 + 1;
    const timeline = screen.getByRole('group');
    timeline.scrollTop = scrolled;
    act(() => {
      timeline.dispatchEvent(new Event('scroll'));
    });
    expect(marker).toHaveTextContent('1850');
    expect(marker).toHaveAttribute('data-visible');
  });

  it('has no year marker when everything fits, or without a ruler', () => {
    const { container, rerender } = render(<Example zoom={1} />);
    expect(container.querySelector('.ts-timeline-marker')).not.toBeInTheDocument();
    rerender(<Example zoom={10} layout="stacked" />);
    expect(container.querySelector('.ts-timeline-marker')).not.toBeInTheDocument();
  });

  it('renders on a server', () => {
    const html = renderToString(
      <Timeline events={events} onSelectedIdChange={() => {}} />,
    );
    expect(html).toContain('April 3, 1800');
  });
});
