import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from '../pagination/Pagination';
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from './Card';

const meta = {
  title: 'Components/Card',
  component: Card,
  subcomponents: { CardHeader, CardBody, CardTitle, CardFooter },
  tags: ['autodocs'],
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

const description =
  'Confederate forces evacuate Richmond after Union troops break the Petersburg lines. Union soldiers enter the capital on the morning of April 3, and Lee surrenders at Appomattox six days later.';

const EventCard = () => {
  const [page, setPage] = useState(3);
  return (
    <Card className="doc-narrow doc-tall">
      <CardHeader eyebrow="1775 — 1865" title="American Conflicts" onClose={() => {}} />
      <CardBody>
        <CardTitle meta="April 3, 1865" secondaryMeta="161 years ago">
          The Fall of Richmond
        </CardTitle>
        <p>{description}</p>
      </CardBody>
      <CardFooter>
        <Pagination page={page} count={7} onPageChange={setPage} />
      </CardFooter>
    </Card>
  );
};

/** Every part. This one is 600px tall, so the body fills the space in the middle. */
export const Event: Story = { render: () => <EventCard /> };

/** Each part is optional. A card fills its parent and is as tall as its content. */
export const BodyOnly: Story = {
  render: () => (
    <Card>
      <CardBody>
        <p>{description}</p>
      </CardBody>
    </Card>
  ),
};

/**
 * When the text is too long for the card, only the body scrolls. Add `tabIndex`, `role` and
 * a label so keyboard and screen reader users can reach it.
 */
export const Scrolling: Story = {
  render: () => (
    <Card className="doc-narrow doc-short">
      <CardHeader eyebrow="1775 — 1865" title="American Conflicts" onClose={() => {}} />
      <CardBody tabIndex={0} role="region" aria-label="Event details">
        <CardTitle meta="April 3, 1865" secondaryMeta="161 years ago">
          The Fall of Richmond
        </CardTitle>
        <p>{description}</p>
        <p>{description}</p>
      </CardBody>
    </Card>
  ),
};
