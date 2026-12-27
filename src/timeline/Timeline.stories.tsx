import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useRef, useState } from 'react';
import { americanEvents, events1776, romanEvents } from '../../stories/events';
import { Button } from '../button/Button';
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from '../card/Card';
import { Pagination } from '../pagination/Pagination';
import { formatDate, sortEvents } from './dates';
import { getMaxZoom, getSuggestedZoom } from './zoom';
import { Timeline, type TimelineActions } from './Timeline';

/**
 * A timeline fills its parent, so give the parent a height. Your app keeps track of the zoom and
 * the selected event.
 *
 * Tab moves to the timeline, the up and down arrows move between events, and Enter selects one.
 * Home and End go to the first and last event.
 */
const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  args: { events: americanEvents, onSelectedIdChange: () => {} },
  argTypes: { zoom: { control: { type: 'range', min: 1, max: 300, step: 1 } } },
} satisfies Meta<typeof Timeline>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { layout: 'scaled', zoom: 1, showConnector: false },
  argTypes: {
    events: { control: false },
    selectedId: { control: false },
    actionsRef: { control: false },
    start: { control: false },
    end: { control: false },
  },
  render: function Render(args) {
    const [selectedId, setSelectedId] = useState<string | null>('richmond');
    return (
      <div className="doc-tall">
        <Timeline {...args} selectedId={selectedId} onSelectedIdChange={setSelectedId} />
      </div>
    );
  },
};

/**
 * The card and the timeline share the selected event. `sortEvents` puts the events in the order
 * of the timeline, so Previous and Next follow it. Closing the card returns the keyboard focus
 * to the event.
 */
export const FullExample: Story = {
  render: function Render() {
    const events = sortEvents(americanEvents);
    const timeline = useRef<TimelineActions>(null);
    const root = useRef<HTMLDivElement>(null);
    const [zoom, setZoom] = useState(1);
    const [maxZoom, setMaxZoom] = useState(1);
    // Every month has a label at the most zoomed in. It depends on the timeline's height.
    useEffect(() => {
      setMaxZoom(
        getMaxZoom(americanEvents, { availableSpace: root.current?.clientHeight ?? 0 }),
      );
    }, []);
    const [selectedId, setSelectedId] = useState<string | null>('richmond');
    const index = events.findIndex(({ id }) => id === selectedId);
    const event = events[index];

    return (
      <>
        <div className="doc-toolbar">
          <Button disabled={zoom <= 1} onClick={() => setZoom(Math.max(1, zoom / 1.5))}>
            Zoom out
          </Button>
          <Button
            disabled={zoom >= maxZoom}
            onClick={() => setZoom(Math.min(maxZoom, zoom * 1.5))}
          >
            Zoom in
          </Button>
        </div>
        <div className="doc-timeline">
          <Timeline
            ref={root}
            events={events}
            selectedId={selectedId}
            onSelectedIdChange={setSelectedId}
            zoom={zoom}
            showConnector
            actionsRef={timeline}
          />
          {event && (
            <Card>
              <CardHeader
                eyebrow="1773 — 1945"
                title="American Conflicts"
                onClose={() => {
                  setSelectedId(null);
                  timeline.current?.focusEvent(event.id);
                }}
              />
              <CardBody>
                <CardTitle subtitle={formatDate(event.date)}>{event.title}</CardTitle>
                <p>{event.description}</p>
              </CardBody>
              <CardFooter>
                <Pagination
                  page={index + 1}
                  count={events.length}
                  onPageChange={(page) => setSelectedId(events[page - 1]?.id ?? null)}
                />
              </CardFooter>
            </Card>
          )}
        </div>
      </>
    );
  },
};

/**
 * `stacked` spaces events evenly, in order, instead of by date. `zoom` has no effect. Without a
 * height from its parent, it is as tall as its events.
 */
export const Stacked: Story = {
  render: function Render() {
    const [selectedId, setSelectedId] = useState('richmond');
    return (
      <Timeline
        events={americanEvents}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
        layout="stacked"
      />
    );
  },
};

/**
 * When the timeline is narrower than 480px, its lines get shorter, its labels get taller so they
 * are easier to tap, and the connector is hidden. This depends on the width of the timeline, not
 * the screen, so it also works in a sidebar.
 *
 * On a small screen, we recommend setting `layout` to `stacked` and placing the card below the
 * timeline, as in this example. Neither happens automatically.
 */
export const SmallScreen: Story = {
  render: function Render() {
    const events = sortEvents(americanEvents);
    const [selectedId, setSelectedId] = useState('richmond');
    const index = events.findIndex(({ id }) => id === selectedId);
    const event = events[index];

    return (
      <div className="doc-phone">
        <Timeline
          events={events}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          layout="stacked"
        />
        <Card>
          <CardHeader eyebrow="1773 — 1945" title="American Conflicts" />
          <CardBody>
            <CardTitle subtitle={event && formatDate(event.date)}>
              {event?.title}
            </CardTitle>
            <p>{event?.description}</p>
          </CardBody>
          <CardFooter>
            <Pagination
              page={index + 1}
              count={events.length}
              onPageChange={(page) => setSelectedId(events[page - 1]?.id ?? selectedId)}
            />
          </CardFooter>
        </Card>
      </div>
    );
  },
};

/**
 * Over a short time, such as one year, the ruler shows months. The events then show their month
 * and day too, since many of them share a year. `start` and `end` make the timeline cover all of
 * 1776, not just the time between the first and last event.
 */
export const OneYear: Story = {
  render: function Render() {
    const [selectedId, setSelectedId] = useState('declaration');
    return (
      <div className="doc-tall">
        <Timeline
          events={events1776}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          start={{ year: 1776 }}
          end={{ year: 1776 }}
        />
      </div>
    );
  },
};

/**
 * When the timeline is long enough to scroll, a marker over the ruler shows the current year.
 * Zoomed in this far, the ruler only labels months, so it can be the only year on screen.
 */
export const YearMarker: Story = {
  render: function Render() {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    return (
      <div className="doc-tall">
        <Timeline
          events={americanEvents}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          zoom={60}
        />
      </div>
    );
  },
};

/**
 * Years before 1 are negative, so 44 BC is `{ year: -44 }`. Use `dateLabel` for a date that isn't
 * exact, such as "c. 753 BC". `getSuggestedZoom` picks a zoom that gives most events room.
 */
export const AncientDates: Story = {
  render: function Render() {
    const [selectedId, setSelectedId] = useState('caesar');
    return (
      <div className="doc-tall">
        <Timeline
          events={romanEvents}
          selectedId={selectedId}
          onSelectedIdChange={setSelectedId}
          zoom={getSuggestedZoom(romanEvents, { availableSpace: 600 })}
        />
      </div>
    );
  },
};
