import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { ShareIcon } from '.';

describe('icons', () => {
  it('are hidden from screen readers by default', () => {
    const { container } = render(<ShareIcon />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('are images when they have a name', () => {
    render(<ShareIcon aria-label="Shared" />);
    expect(screen.getByRole('img', { name: 'Shared' })).not.toHaveAttribute(
      'aria-hidden',
    );
  });

  it('pass class names and the ref to the svg', () => {
    const ref = createRef<SVGSVGElement>();
    render(<ShareIcon ref={ref} className="mine" />);
    expect(ref.current).toHaveClass('ts-icon', 'mine');
  });
});
