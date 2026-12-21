import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from '../button/Button';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('shows the title, message and action', () => {
    render(
      <EmptyState title="No events yet" action={<Button>Add event</Button>}>
        Add the first event to start your timeline.
      </EmptyState>,
    );
    expect(screen.getByText('No events yet')).toBeInTheDocument();
    expect(screen.getByText(/Add the first event/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add event' })).toBeInTheDocument();
  });

  it('passes native props, class names and the ref to its root', () => {
    const ref = createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} title="Nothing here" className="mine" role="status" />);
    expect(ref.current).toBe(screen.getByRole('status'));
    expect(ref.current).toHaveClass('ts-empty-state', 'mine');
  });
});
