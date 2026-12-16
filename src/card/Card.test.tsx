import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Card, CardBody, CardFooter, CardHeader, CardTitle } from './Card';

describe('Card', () => {
  it('puts the header title above the body title in the outline', () => {
    render(
      <Card>
        <CardHeader eyebrow="1775 — 1865" title="American Conflicts" />
        <CardBody>
          <CardTitle meta="April 3, 1865" secondaryMeta="161 years ago">
            The Fall of Richmond
          </CardTitle>
        </CardBody>
      </Card>,
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'American Conflicts' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: 'The Fall of Richmond' }),
    ).toBeInTheDocument();
    expect(screen.getByText('April 3, 1865').parentElement).toHaveTextContent(
      'April 3, 1865 161 years ago',
    );
  });

  it('has a close button only when the app can close it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { rerender } = render(<CardHeader title="American Conflicts" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<CardHeader title="American Conflicts" onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('leaves out the meta line when there is nothing to show', () => {
    const { container } = render(<CardTitle>The Fall of Richmond</CardTitle>);
    expect(container.querySelector('.ts-card-meta')).not.toBeInTheDocument();
  });

  it('passes class names and the ref to every part', () => {
    const refs = {
      card: createRef<HTMLElement>(),
      header: createRef<HTMLElement>(),
      body: createRef<HTMLDivElement>(),
      title: createRef<HTMLDivElement>(),
      footer: createRef<HTMLElement>(),
    };
    render(
      <Card ref={refs.card} className="mine">
        <CardHeader ref={refs.header} className="mine" title="American Conflicts" />
        <CardBody ref={refs.body} className="mine">
          <CardTitle ref={refs.title} className="mine">
            The Fall of Richmond
          </CardTitle>
        </CardBody>
        <CardFooter ref={refs.footer} className="mine" />
      </Card>,
    );
    expect(refs.card.current).toHaveClass('ts-card', 'mine');
    expect(refs.header.current).toHaveClass('ts-card-header', 'mine');
    expect(refs.body.current).toHaveClass('ts-card-body', 'mine');
    expect(refs.title.current).toHaveClass('ts-card-title', 'mine');
    expect(refs.footer.current).toHaveClass('ts-card-footer', 'mine');
  });
});
