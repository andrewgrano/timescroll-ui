import { useRef, useState } from 'react';
import {
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  CardTitle,
  formatDate,
  Pagination,
  sortEvents,
  Timeline,
  type TimelineActions,
} from '../src';
import { americanEvents } from './events';

const events = sortEvents(americanEvents);

/** The working timeline at the top of the Introduction. */
export const IntroExample = () => {
  const timeline = useRef<TimelineActions>(null);
  const [selectedId, setSelectedId] = useState<string | null>('richmond');
  const index = events.findIndex(({ id }) => id === selectedId);
  const event = events[index];

  return (
    // Keeps Storybook's own text styles out of the example.
    <div className="doc-intro-example sb-unstyled">
      <Timeline
        events={events}
        selectedId={selectedId}
        onSelectedIdChange={setSelectedId}
        showConnector
        actionsRef={timeline}
        aria-label="American conflicts"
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
  );
};
