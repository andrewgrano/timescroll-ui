import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from '../pagination/Pagination';
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from './Card';

/**
 * A card is built from these parts. Use only the ones you need:
 *
 * - `CardHeader` has a title, an optional line above it, and an optional close button.
 * - `CardBody` holds the content, and scrolls if there is too much to fit.
 * - `CardTitle` goes in the body. It has a large heading, with an optional subtitle.
 * - `CardFooter` stays at the bottom, for actions or `Pagination`.
 *
 * A card fills the width of its parent.
 */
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

/**
 * This card is 600px tall, so the body fills the space between the header and footer. The
 * subtitle is usually plain text, but it can have its own styles, as it does here.
 */
export const FullExample: Story = {
  render: function Render() {
    const [page, setPage] = useState(3);
    return (
      <Card className="doc-narrow doc-tall">
        <CardHeader eyebrow="1775 — 1865" title="American Conflicts" onClose={() => {}} />
        <CardBody>
          <CardTitle
            subtitle={
              <>
                April 3, 1865 •{' '}
                <span style={{ color: 'var(--ts-text-muted)' }}>161 years ago</span>
              </>
            }
          >
            The Fall of Richmond
          </CardTitle>
          <p>{description}</p>
        </CardBody>
        <CardFooter>
          <Pagination page={page} count={7} onPageChange={setPage} />
        </CardFooter>
      </Card>
    );
  },
};

/** Without a height, a card is as tall as its content. */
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
 * When the text is too long for the card, only the body scrolls. Give `CardBody` a `tabIndex`,
 * `role` and `aria-label`, as in this example, so people can scroll it with a keyboard and
 * screen readers can announce it.
 */
export const Scrolling: Story = {
  render: () => (
    <Card className="doc-narrow doc-short">
      <CardHeader eyebrow="1775 — 1865" title="American Conflicts" onClose={() => {}} />
      <CardBody tabIndex={0} role="region" aria-label="Event details">
        <CardTitle subtitle="April 3, 1865">The Fall of Richmond</CardTitle>
        <p>{description}</p>
        <p>{description}</p>
      </CardBody>
    </Card>
  ),
};
